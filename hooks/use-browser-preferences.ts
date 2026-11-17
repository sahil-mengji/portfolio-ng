"use client"

import { useCallback, useSyncExternalStore } from "react"

const visibilityListeners = new Set<() => void>()
const notifyVisibility = () => visibilityListeners.forEach((notify) => notify())
function subscribeVisibility(notify: () => void) {
  visibilityListeners.add(notify)
  if (visibilityListeners.size === 1)
    document.addEventListener("visibilitychange", notifyVisibility)
  return () => {
    visibilityListeners.delete(notify)
    if (!visibilityListeners.size)
      document.removeEventListener("visibilitychange", notifyVisibility)
  }
}
const visible = () => document.visibilityState !== "hidden"
const serverFalse = () => false
export function usePageVisibility() {
  return useSyncExternalStore(subscribeVisibility, visible, serverFalse)
}

const media = new Map<string, MediaQueryList>()
function queryList(query: string) {
  if (!media.has(query)) media.set(query, window.matchMedia(query))
  return media.get(query)!
}
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = queryList(query)
      list.addEventListener("change", notify)
      return () => list.removeEventListener("change", notify)
    },
    [query]
  )
  const snapshot = useCallback(() => queryList(query).matches, [query])
  return useSyncExternalStore(subscribe, snapshot, serverFalse)
}
export function useReducedMotionPreference() {
  return useMediaQuery("(prefers-reduced-motion: reduce)")
}

const subscribeStatic = () => () => {}
const lowPower = () =>
  navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
export function useLowPowerDevice() {
  return useSyncExternalStore(subscribeStatic, lowPower, serverFalse)
}
