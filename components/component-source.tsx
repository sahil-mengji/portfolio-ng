import fs from "fs"
import path from "path"

import { CopyButton } from "@/components/copy-button"

// Registry source viewer: resolves the display path against the local
// tree and renders the file with a copy button. p4 serves these through
// its generated registry JSONs; reading the mirrored files directly is
// equivalent here since the tree is copied 1:1.
// Keep each filesystem read under a literal root for Next's file tracer.
const SOURCE_READERS = {
  registry: (file: string) =>
    fs.readFileSync(path.join(process.cwd(), "registry", file), "utf-8"),
  app: (file: string) =>
    fs.readFileSync(path.join(process.cwd(), "app", file), "utf-8"),
  components: (file: string) =>
    fs.readFileSync(path.join(process.cwd(), "components", file), "utf-8"),
  lib: (file: string) =>
    fs.readFileSync(path.join(process.cwd(), "lib", file), "utf-8"),
  hooks: (file: string) =>
    fs.readFileSync(path.join(process.cwd(), "hooks", file), "utf-8"),
}

const ALIASES: Record<string, string> = {
  "components/tabs.tsx": "components/base/ui/tabs.tsx",
}

async function resolveSource(title?: string, src?: string, name?: string) {
  // `src` wins when present (p4's src/… paths map to the mirrored tree
  // by stripping the leading src/). Otherwise the display title doubles
  // as the path; demo names fall back to the examples folder.
  const rel = (src ? src.replace(/^src\//, "") : title) ?? ""
  const key = ALIASES[rel] ?? rel
  const candidates = [
    key,
    `${key}.tsx`,
    `${key}.ts`,
    ...(name
      ? [
          `registry/examples/${name}.tsx`,
          `registry/components/${name}/${name}.tsx`,
          `registry/components/${name}.tsx`,
        ]
      : []),
  ]
  for (const candidate of candidates) {
    if (!candidate || candidate.split(/[\\/]/).includes("..")) continue
    const [prefix, ...rest] = candidate.split("/")
    const explicit = SOURCE_READERS[prefix as keyof typeof SOURCE_READERS]
    const readers = [
      () => SOURCE_READERS.registry(candidate),
      ...(explicit ? [() => explicit(rest.join("/"))] : []),
      ...Object.entries(SOURCE_READERS)
        .filter(([root]) => root !== "registry")
        .map(
          ([, read]) =>
            () =>
              read(candidate)
        ),
    ]
    for (const read of readers) {
      try {
        return read()
      } catch {
        // Missing candidates are expected when the documentation uses a display title.
      }
    }
  }
  return null
}

export async function ComponentSource({
  name: _name,
  title,
  src,
  showLineNumbers = false,
  collapsible: _collapsible,
}: {
  name?: string
  title?: string
  src?: string
  showLineNumbers?: boolean
  collapsible?: boolean | string
}) {
  const source = await resolveSource(title, src, _name)

  if (source === null) {
    return (
      <div className="my-[1.25em] rounded-xl border border-line p-4">
        <p className="font-mono text-sm text-muted-foreground">
          Source not available for {title ?? src ?? _name ?? "this file"}.
        </p>
      </div>
    )
  }

  return (
    <div className="my-[1.25em] rounded-xl bg-code text-code-foreground">
      <div className="flex items-center gap-3 border-b px-4 py-2.5 text-sm text-muted-foreground">
        <p className="truncate">{title}</p>
        <span className="ml-auto">
          <CopyButton text={source} />
        </span>
      </div>
      <pre className="no-scrollbar overflow-x-auto overscroll-x-contain px-4 py-4">
        <code
          className="min-w-full font-mono text-sm"
          {...(showLineNumbers ? { "data-line-numbers": "" } : {})}
        >
          {source}
        </code>
      </pre>
    </div>
  )
}
