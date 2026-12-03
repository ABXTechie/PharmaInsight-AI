// Smooth in-page navigation that also moves keyboard focus to the target
// section, so screen-reader and keyboard users land where they asked to go.
export function scrollToSection(event, href) {
  if (!href?.startsWith("#")) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  event?.preventDefault();

  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  window.history.replaceState(null, "", href);

  if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
}
