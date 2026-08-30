/**
 * The theme is an external system, not React state.
 *
 * It lives in two places React does not own: the `data-theme` attribute on
 * <html> (written before first paint by the inline script in layout.tsx, so
 * a dark-mode visitor never sees a white frame) and localStorage. Mirroring
 * that into a component's useState meant two writers and no reader — the
 * command palette's "Toggle theme" flipped the attribute directly while the
 * header button's copy of the value went stale, so its icon then showed the
 * wrong glyph until the next remount. Every writer now goes through
 * `toggleTheme`/`applyTheme`, and every reader subscribes here.
 */

export type Theme = "light" | "dark";

const STORAGE_KEY = "halyard-theme";
const EVENT = "halyard:themechange";

export function readTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Server and hydration snapshot. Matches the `data-theme` the server-rendered
 *  <html> carries, so hydration compares like with like; useSyncExternalStore
 *  swaps in the real client value on the pass right after hydration. */
export function readServerTheme(): Theme {
  return "light";
}

export function applyTheme(next: Theme): void {
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Private browsing can deny storage. The session still switches; only
    // the persistence is lost, which is not worth surfacing to the user.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function toggleTheme(): Theme {
  const next: Theme = readTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  return next;
}

export function subscribeToTheme(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}
