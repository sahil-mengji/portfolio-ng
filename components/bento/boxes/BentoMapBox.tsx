"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "next-themes"
import Image from "next/image"
import type { StyleSpecification } from "maplibre-gl"
import { HomeBox } from "@/components/bento/HomeBox"
import { useThemeColorContext } from "@/components/theme-provider"
import { ensureContrast, hexToOklch, oklchToHex } from "@/lib/color-utils"
import { useElementActivity } from "@/hooks/use-element-activity"
import { Map, MapMarker, MapRoute, MarkerContent } from "@/components/ui/map"

const CITY = { name: "Mangalore", country: "India", lat: 12.9141, lng: 74.856 }
const CENTER: [number, number] = [CITY.lng, CITY.lat]
// A five-kilometre area ring, rather than a claimed municipal boundary.
const CITY_AREA: [number, number][] = Array.from({ length: 97 }, (_, index) => {
  const angle = (index / 96) * Math.PI * 2
  return [
    CITY.lng +
      (5 / 111.32 / Math.cos((CITY.lat * Math.PI) / 180)) * Math.cos(angle),
    CITY.lat + (5 / 111.32) * Math.sin(angle),
  ]
})
const AREA_DASH: [number, number] = [0, 2.8]
const STYLE_URL =
  "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"

function colorMap(
  raw: StyleSpecification,
  surface: string,
  ink: string,
  dark: boolean,
  waterTone: string
) {
  const style = structuredClone(raw)
  const base = hexToOklch(surface)
  const water = hexToOklch(waterTone)
  const shade = (offset: number, chroma = base.c) =>
    oklchToHex(Math.max(0.08, Math.min(0.98, base.l + offset)), chroma, base.h)
  const waterColor = oklchToHex(
    Math.max(0.12, Math.min(0.92, base.l + (dark ? 0.11 : -0.1))),
    Math.min(0.075, water.c),
    water.h
  )
  for (const layer of style.layers) {
    const paint = layer.paint as Record<string, unknown> | undefined
    if (!paint) continue
    const id = layer.id.toLowerCase()
    const tint =
      layer.type === "background"
        ? surface
        : id.includes("water")
          ? waterColor
          : /(park|landcover|landuse|forest|grass)/.test(id)
            ? shade(dark ? 0.045 : -0.035, base.c * 0.7)
            : layer.type === "symbol"
              ? ink
              : /(building|residential)/.test(id)
                ? shade(dark ? 0.075 : -0.055, base.c * 0.6)
                : layer.type === "line"
                  ? shade(dark ? 0.17 : 0.08, base.c * 0.25)
                  : surface
    for (const key of [
      "background-color",
      "fill-color",
      "fill-outline-color",
      "line-color",
      "text-color",
    ]) {
      if (key in paint) paint[key] = tint
    }
    if ("text-halo-color" in paint) paint["text-halo-color"] = surface
  }
  return style
}

export function BentoMapBox() {
  const { palette, isOverridden } = useThemeColorContext()
  const { resolvedTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const surface = isOverridden ? palette.surface : dark ? "#0a0a0a" : "#edeefd"
  const markerColor = ensureContrast(
    isOverridden ? palette.brand : "#225dd3",
    surface,
    3
  )
  const ink = isOverridden ? palette.cardText : dark ? "#f4f4f5" : "#252735"
  const darkMap = hexToOklch(ink).l > 0.65
  const [raw, setRaw] = useState<StyleSpecification | null>(null)
  const [failed, setFailed] = useState(false)
  // On coarse pointers the map spans the full column width; an
  // interactive drag/zoom layer there would trap the page's vertical
  // scroll. Keep it a framed picture on touch, a map on fine pointers.
  const [coarse, setCoarse] = useState(false)

  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse) and (max-width: 1023px)")
    const sync = () => setCoarse(media.matches)
    sync()
    media.addEventListener("change", sync)
    return () => media.removeEventListener("change", sync)
  }, [])
  const sceneRef = useRef<HTMLDivElement>(null)
  const { animated } = useElementActivity(sceneRef)
  const waterTone = isOverridden ? palette.secondary : "#aac8e5"
  const styles = useMemo(
    () =>
      raw
        ? { light: colorMap(raw, surface, ink, darkMap, waterTone) }
        : undefined,
    [raw, surface, ink, darkMap, waterTone]
  )
  useEffect(() => {
    const controller = new AbortController()
    fetch(STYLE_URL, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Map unavailable")
        return response.json()
      })
      .then(setRaw)
      .catch((error) => {
        if (error.name !== "AbortError") setFailed(true)
      })
    return () => controller.abort()
  }, [])
  return (
    <HomeBox
      boxKey="map"
      surfaceOverride="var(--background)"
      outerClassName="bento-map h-full w-full"
      className="p-0"
    >
      <div
        ref={sceneRef}
        className="relative h-full w-full overflow-hidden"
        style={{ background: surface }}
      >
        {styles && (
          <Map
            theme="light"
            styles={styles}
            center={CENTER}
            zoom={10.5}
            pitch={0}
            bearing={0}
            maxPitch={0}
            scrollZoom={false}
            dragPan={!coarse}
            touchZoomRotate={!coarse}
            dragRotate={false}
            touchPitch={false}
            attributionControl={false}
          >
            <MapRoute
              coordinates={CITY_AREA}
              color={markerColor}
              width={2}
              opacity={0.8}
              dashArray={AREA_DASH}
              interactive={false}
            />
            <MapMarker
              longitude={CITY.lng}
              latitude={CITY.lat}
              anchor="left"
              offset={[-22, 0]}
            >
              <MarkerContent>
                <div className="flex items-center gap-2.5">
                  <span
                    className="relative grid size-11 place-items-center rounded-full border border-current/20"
                    style={{
                      color: ink,
                      background: `color-mix(in srgb, ${markerColor} 15%, transparent)`,
                    }}
                  >
                    <span
                      className="size-[18px] rounded-full ring-[3px] ring-white/80"
                      style={{ background: markerColor }}
                    />
                  </span>
                  <div
                    className="rounded-lg px-2 py-1 shadow-sm"
                    style={{ color: ink, background: surface }}
                  >
                    <p className="text-lg leading-tight font-semibold">
                      {CITY.name}
                    </p>
                    <p className="mt-0.5 text-xs opacity-80">{CITY.country}</p>
                  </div>
                </div>
              </MarkerContent>
            </MapMarker>
          </Map>
        )}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-6 -right-8 w-44 opacity-55"
          style={{
            animation: "bento-cloud-drift 45s ease-in-out infinite alternate",
            animationPlayState: animated ? "running" : "paused",
          }}
        >
          <Image
            src="/clouds/cloud-1.png"
            alt=""
            width={176}
            height={108}
            sizes="176px"
            className="h-auto w-full"
          />
        </div>
        <p
          className="pointer-events-none absolute top-4 left-4 text-xs font-medium"
          style={{ color: ink }}
        >
          Based in
        </p>
        <p
          className="pointer-events-none absolute bottom-4 left-4 text-xs opacity-80"
          style={{ color: ink }}
        >
          {CITY.lat.toFixed(4)}° N · {CITY.lng.toFixed(4)}° E
        </p>
        <p
          className="pointer-events-none absolute right-4 bottom-4 text-[11px] opacity-75"
          style={{ color: ink }}
        >
          City area · ~5 km
        </p>
        {failed && (
          <p
            role="status"
            className="absolute inset-0 grid place-items-center text-sm"
            style={{ color: ink }}
          >
            {CITY.name}, {CITY.country} · Map unavailable
          </p>
        )}
      </div>
    </HomeBox>
  )
}
export default BentoMapBox
