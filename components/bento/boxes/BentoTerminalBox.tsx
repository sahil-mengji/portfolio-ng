"use client"

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"
import { ArrowUpRight, Terminal } from "lucide-react"
import { useRouter } from "next/navigation"
import { HomeBox } from "@/components/bento/HomeBox"
import styles from "./terminal-cell.module.css"

type Entry = { command?: string; text: string }
const WELCOME: Entry = {
  text: "A small window into my world.\nType help to get started.",
}
const COMMANDS = [
  "help",
  "whoami",
  "ls",
  "pwd",
  "date",
  "clear",
  "open showcase",
  "open blogs",
  "open stickers",
]
const ROUTES: Record<string, string> = {
  showcase: "/showcase",
  blogs: "/blogs",
  stickers: "/stickers",
}
const SYNTAX_TOKENS =
  /(\b(?:help|whoami|ls|pwd|date|clear|open)\b|~\/[\w./-]+|\/[\w./-]+|\b(?:showcase|blogs|stickers)\/?|\b(?:Sahil|Mengji)\b|→|❯|\b\d+(?:[.:/-]\d+)*\b)/gi

function highlightTerminalText(text: string) {
  return text.split(SYNTAX_TOKENS).map((part, index) => {
    if (!part) return null
    const token = part.toLowerCase()
    const className =
      /^(help|whoami|ls|pwd|date|clear|open)$/.test(token)
        ? styles.tokenCommand
        : /^(~\/|\/)/.test(token)
          ? styles.tokenPath
          : /^(showcase\/?|blogs\/?|stickers\/?)$/.test(token)
            ? styles.tokenRoute
            : /^(sahil|mengji)$/.test(token)
              ? styles.tokenName
              : /^(→|❯)$/.test(part)
                ? styles.tokenOperator
                : /^\d/.test(token)
                  ? styles.tokenNumber
                  : undefined
    return className ? (
      <span className={className} key={`${index}-${part}`}>
        {part}
      </span>
    ) : (
      part
    )
  })
}

export function BentoTerminalBox() {
  const router = useRouter()
  const [entries, setEntries] = useState<Entry[]>([WELCOME])
  const [value, setValue] = useState("")
  const [announcement, setAnnouncement] = useState("")
  const history = useRef<string[]>([])
  const position = useRef(0)
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = scroll.current
    if (node) node.scrollTop = node.scrollHeight
  }, [entries])

  function run(raw: string) {
    const command = raw.trim()
    if (!command) return
    history.current = [...history.current, command].slice(-50)
    position.current = history.current.length
    setValue("")
    const normalized = command.toLowerCase().replace(/\s+/g, " ")
    if (normalized === "clear") {
      setEntries([])
      setAnnouncement("Terminal cleared.")
      return
    }
    let text: string
    switch (normalized) {
      case "help":
        text =
          "whoami  → a quick introduction\nls      → explore the site\nopen    → open showcase / blogs / stickers\npwd     → where you are\ndate    → your local time\nclear   → a fresh start\n↑ / ↓ history · Tab to complete"
        break
      case "whoami":
        text =
          "Sahil Mengji\nDesigner & developer.\nI make interfaces, useful tools, and little things you can play with."
        break
      case "ls":
        text =
          "showcase/    selected projects\nblogs/       notes & stories\nstickers/    the sticker collection\n\nTry: open showcase"
        break
      case "pwd":
        text = "~/sahil-mengji/portfolio"
        break
      case "date":
        text = new Date().toLocaleString(undefined, {
          dateStyle: "full",
          timeStyle: "short",
        })
        break
      default: {
        const destination = normalized.startsWith("open ")
          ? normalized.slice(5).replace(/^\/+|\/+$/g, "")
          : ""
        if (ROUTES[destination]) {
          text = `Opening ${destination}…`
          router.push(ROUTES[destination])
        } else if (normalized === "open")
          text = "Try: open showcase, open blogs, or open stickers."
        else
          text = `Command not found: ${command}\nType help for things you can try.`
      }
    }
    setEntries((old) => [...old, { command, text }].slice(-30))
    setAnnouncement(text)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    run(value)
  }
  function keyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      position.current = Math.max(
        0,
        Math.min(
          history.current.length,
          position.current + (event.key === "ArrowUp" ? -1 : 1)
        )
      )
      setValue(history.current[position.current] ?? "")
    } else if (event.key === "Tab" && value.trim()) {
      const matches = COMMANDS.filter((command) =>
        command.startsWith(value.trim().toLowerCase())
      )
      if (matches.length === 1) {
        event.preventDefault()
        setValue(matches[0])
      }
    }
  }

  return (
    <HomeBox
      boxKey="terminal"
      surfaceOverride="#17201c"
      outerClassName="bento-terminal h-full w-full"
      className={styles.terminal}
    >
      <header className={styles.chrome}>
        <span className={styles.lights} aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <h3>
          <Terminal size={12} aria-hidden /> sahil@portfolio: ~
        </h3>
        <span className={styles.version}>/bin/hello</span>
      </header>
      <div
        ref={scroll}
        className={styles.output}
        tabIndex={0}
        role="region"
        aria-label="Terminal output"
      >
        {entries.map((entry, index) => (
          <div key={index} className={styles.entry}>
            {entry.command && (
              <p className={styles.command}>
                <span aria-hidden>~ ❯</span>{" "}
                <span className={styles.commandText}>
                  {highlightTerminalText(entry.command)}
                </span>
              </p>
            )}
            <p className={styles.response}>
              {highlightTerminalText(entry.text)}
            </p>
          </div>
        ))}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
      <form className={styles.prompt} onSubmit={submit}>
        <span aria-hidden>~ ❯</span>
        <input
          aria-label="Terminal command"
          placeholder="Type a command…"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={keyDown}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="submit" aria-label="Run command">
          <ArrowUpRight size={17} />
        </button>
      </form>
      <footer className={styles.suggestions}>
        <span>TRY</span>
        {["help", "whoami", "ls"].map((command) => (
          <button type="button" key={command} onClick={() => run(command)}>
            {command}
            <span aria-hidden> ↵</span>
          </button>
        ))}
      </footer>
    </HomeBox>
  )
}
export default BentoTerminalBox
