// Native scrolling leaves wheel/touch gestures to the browser and needs no idle RAF.
export function smoothScrollTo(target: number, _duration?: number) {
  window.scrollTo({top:target,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})
}
export function cancelSmoothScroll() {
  window.scrollTo({top:window.scrollY,behavior:"instant"})
}
