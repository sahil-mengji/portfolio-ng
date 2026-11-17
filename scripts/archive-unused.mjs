/** Conservative file reachability audit. Run without --apply to review the manifest. */
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
const trees = [
  "app",
  "components",
  "config",
  "features",
  "hooks",
  "lib",
  "registry",
  "styles",
  "types",
  "utils",
  "scripts",
]
const legacy = ["p2", "p4", "components/bento/p2", "components/bento/p2 copy"]
const legacyPath = (p) => legacy.some((d) => p === d || p.startsWith(d + "/"))
const code = /\.(tsx?|jsx?|mjs|cjs|mts|css)$/
function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]
    )
}
const files = trees.flatMap(walk).filter((p) => code.test(p) && !legacyPath(p))
const all = new Set(files)
function resolve(spec, from) {
  const base = spec.startsWith("@/")
    ? spec.slice(2)
    : spec.startsWith(".")
      ? path.posix.normalize(path.posix.join(path.posix.dirname(from), spec))
      : null
  if (!base) return null
  return [
    base,
    ...[
      ".ts",
      ".tsx",
      ".js",
      ".jsx",
      ".mjs",
      ".cjs",
      ".mts",
      ".css",
      "/index.ts",
      "/index.tsx",
      "/index.js",
    ].map((ext) => base + ext),
  ].find((p) => all.has(p))
}
const reachable = new Set()
function visit(file) {
  if (!file || reachable.has(file)) return
  reachable.add(file)
  const source = fs.readFileSync(file, "utf8")
  const ast = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  )
  function node(n) {
    if (
      (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) &&
      n.moduleSpecifier &&
      ts.isStringLiteral(n.moduleSpecifier)
    )
      visit(resolve(n.moduleSpecifier.text, file))
    if (
      ts.isCallExpression(n) &&
      n.arguments.length &&
      ts.isStringLiteral(n.arguments[0]) &&
      (n.expression.kind === ts.SyntaxKind.ImportKeyword ||
        n.expression.getText(ast) === "require")
    )
      visit(resolve(n.arguments[0].text, file))
    ts.forEachChild(n, node)
  }
  node(ast)
  for (const m of source.matchAll(
    /(?:@import\s+["']|url\(["']?)([^"'\)]+)["']/g
  ))
    visit(resolve(m[1].startsWith(".") ? m[1] : "./" + m[1], file))
}
// Every route and convention file is an entry point, including metadata routes.
files
  .filter((p) => p.startsWith("app/") || p.startsWith("scripts/"))
  .forEach(visit)
for (const p of fs.readdirSync(".").filter((p) => code.test(p))) visit(p)
// MDX source viewers read files without importing them; preserve these roots too.
for (const file of walk("content").filter((p) => p.endsWith(".mdx"))) {
  const source = fs.readFileSync(file, "utf8")
  for (const tag of source.matchAll(
    /<Component(?:Source|Preview)\b[\s\S]*?>/g
  )) {
    for (const attr of tag[0].matchAll(/(?:src|title|name)="([^"]+)"/g)) {
      let value = attr[1].replace(/^src\//, "")
      if (value === "components/tabs.tsx") value = "components/base/ui/tabs.tsx"
      for (const base of [
        "",
        "registry/",
        "app/",
        "components/",
        "lib/",
        "hooks/",
        "registry/examples/",
        "registry/components/",
      ]) {
        visit(resolve("@/" + base + value, "app/page.tsx"))
        visit(
          resolve(
            "@/" + base + value + "/" + value.split("/").at(-1),
            "app/page.tsx"
          )
        )
      }
    }
  }
}
const unused = files.filter((p) => !reachable.has(p))
const manifest = {
  method:
    "Imports, exports, literal dynamic imports, all App Router entry points, scripts, root configuration, and MDX preview/source references. File-level reachability; not individual exports.",
  legacyDirectories: legacy,
  files: unused,
}
if (process.argv.includes("--apply")) {
  fs.mkdirSync("archive", { recursive: true })
  const previous = fs.existsSync("archive/manifest.json")
    ? JSON.parse(fs.readFileSync("archive/manifest.json", "utf8"))
    : { files: [], legacyDirectories: [] }
  for (const p of [...legacy, ...unused]) {
    if (fs.existsSync(p) && fs.existsSync("archive/" + p))
      throw new Error("Archive destination already exists: " + p)
  }
  for (const p of [...legacy, ...unused]) {
    if (!fs.existsSync(p)) continue
    const dest = "archive/" + p
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.renameSync(p, dest)
  }
  fs.writeFileSync(
    "archive/manifest.json",
    JSON.stringify(
      {
        ...manifest,
        files: [...new Set([...previous.files, ...unused])],
        legacyDirectories: [
          ...new Set([...previous.legacyDirectories, ...legacy]),
        ],
      },
      null,
      2
    ) + "\n"
  )
}
console.log(JSON.stringify(manifest, null, 2))
