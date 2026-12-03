import { projects } from "@/lib/showcase-projects"
import type { ShowcaseSheetData } from "./showcase-sheet-context"

export type ShowcaseItem = ShowcaseSheetData & {
  id: string
  img: string
  type: string
  tone: string
  number: number
  shortTitle: string
  summary: string
}
const NOTES: Record<string, { title?: string; summary: string; tone: string }> =
  {
    "IMS - Information Management System": {
      title: "Student IMS",
      summary: "Everyday campus life, a little more organised.",
      tone: "#d1c8df",
    },
    "Postgrad Platform": {
      title: "Postgrad",
      summary: "A clearer path through research and discovery.",
      tone: "#c9ddd5",
    },
    Synkerr: {
      summary: "Tools for the people who make a campus work.",
      tone: "#d9d1bd",
    },
    "Kreatify Studios": {
      summary: "A creative studio with a personality of its own.",
      tone: "#d6c7b9",
    },
    SoundSynk: {
      summary: "One room. Many speakers. The same soundtrack.",
      tone: "#c4d1e1",
    },
    "ACE Platform": {
      title: "ACE",
      summary: "Learning, collaboration, and a place to grow.",
      tone: "#c6d2bc",
    },
    Algorythm: {
      summary: "Making the inner workings of algorithms visible.",
      tone: "#dbbfae",
    },
    "E-Cell NITK": {
      summary: "A home for ideas and the people who build them.",
      tone: "#c2d8d9",
    },
    "ESIC NITK": {
      summary: "A digital space for a community of makers.",
      tone: "#d8cad8",
    },
    Logos: {
      title: "Marks & identities",
      summary: "Small shapes. Distinct personalities.",
      tone: "#e1d0b5",
    },
    Polkaflow: {
      summary: "A friendlier interface to the world of Web3.",
      tone: "#d5c8df",
    },
  }
const TONES = ["#cbd8ce", "#d9c9b9", "#c8d5df", "#dfd3bd"]
export function assetPath(url: string | null | undefined): string {
  if (!url) return ""
  if (url === "ace1.png") return "/projects/logos/ace.png"
  return /^(https?:|data:|blob:)/.test(url)
    ? url
    : `/${url.replace(/^\.?\/+/, "")}`
}
export const showcaseItems: ShowcaseItem[] = projects
  .filter((project) => project.photos?.length)
  .map((project, number) => {
    const notes = NOTES[project.title]
    const photos = (project.photos ?? []).map((photo) => ({
      ...photo,
      url: assetPath(photo.url),
    }))
    const cover =
      photos.find(
        (photo) =>
          photo.type ===
          (project.title.startsWith("IMS") ? "mobile" : "desktop")
      ) ||
      photos.find((photo) => photo.type !== "logo") ||
      photos[0]
    return {
      ...project,
      id: project.title,
      photos,
      logo: assetPath(project.logo),
      img: cover.url,
      type: cover.type || "image",
      tone: notes?.tone || TONES[number % TONES.length],
      number: number + 1,
      shortTitle: notes?.title || project.title,
      summary: notes?.summary || project.description.split(". ")[0] + ".",
    }
  })
