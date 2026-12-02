"use client";
// Addresses for the single-page apps (the student journey and the counsellor portal).
//
// Every screen has its own path (/book, /questions/2, /hub/courses, /counselor/students/ayesha/tasks…),
// so the browser's Back and Forward step between screens and a refresh stays on the same screen.
// Moving around never reloads: the app pushes the path itself and keeps its state in memory
// (mirrored to sessionStorage, see `useSaved`, so a refresh keeps it too).
//
// `resolve(path)` says where a path may go for the app's current state: the same path when the
// screen can be shown, otherwise the screen to show instead. A history entry whose screen can no
// longer be shown (the booking screens once a session is booked, say) is stepped over in the
// direction the person was going, so Back never sends anyone in a loop, and never past the first
// entry of this app (that would leave the site).
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

type Go = (path: string, opts?: { replace?: boolean }) => void;
type Nav = { path: string; go: Go; back: (fallback: string) => void };
const Ctx = createContext<Nav | null>(null);
export function useNav() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useNav needs NavProvider");
  return v;
}

const IX = "__appIx"; // this entry's position among the app's own history entries
const stateIx = (s: unknown) => (s && typeof s === "object" && typeof (s as Record<string, unknown>)[IX] === "number" ? (s as Record<string, number>)[IX] : null);
const clean = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p) || "/";

export function NavProvider({ resolve, children }: { resolve: (path: string) => string; children: (path: string | null) => ReactNode }) {
  // null until mounted: the server and the first client render don't know the address.
  const [path, setPath] = useState<string | null>(null);
  const ix = useRef(0);
  const skipping = useRef<null | "back" | "forward">(null);
  const resolveRef = useRef(resolve);
  useEffect(() => { resolveRef.current = resolve; });

  const write = useCallback((p: string, replace: boolean) => {
    if (!replace) ix.current += 1;
    const state = { ...(window.history.state ?? {}), [IX]: ix.current };
    if (replace) window.history.replaceState(state, "", p); else window.history.pushState(state, "", p);
    save(IX, ix.current);
  }, []);

  const go = useCallback<Go>((p, opts) => {
    if (p === clean(window.location.pathname)) { setPath(p); return; }
    write(p, !!opts?.replace);
    setPath(p);
  }, [write]);

  // The in-app "back" buttons: step back if the previous entry is ours, otherwise go to `fallback`.
  const back = useCallback((fallback: string) => { if (ix.current > 0) window.history.back(); else go(fallback); }, [go]);

  // First load (or a refresh): take the address as it is, or the screen it should be.
  useEffect(() => {
    const p = clean(window.location.pathname);
    ix.current = stateIx(window.history.state) ?? loadSaved<number>(IX) ?? 0;
    const r = resolveRef.current(p);
    write(r, true);
    setPath(r);
  }, [write]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      // Our own entries are handled here only. Next.js would otherwise re-render the page that was
      // open when the entry was made (after a refresh that is a different built page), leaving a
      // stale copy of the app on screen.
      if (stateIx(e.state) === null) return;
      e.stopImmediatePropagation();
      const p = clean(window.location.pathname);
      const was = ix.current;
      const now = stateIx(e.state) ?? 0;
      ix.current = now;
      const r = resolveRef.current(p);
      if (r === p) { skipping.current = null; setPath(p); return; }
      // This screen can't be shown any more: keep going the same way, unless that would leave the app.
      const dir = skipping.current ?? (now < was ? "back" : "forward");
      if (dir === "back" && now > 0) { skipping.current = "back"; window.history.back(); return; }
      if (dir === "forward") {
        skipping.current = "forward";
        const before = window.location.href;
        window.history.forward();
        // No later entry: settle here, on the screen this one should be.
        setTimeout(() => { if (window.location.href === before && skipping.current === "forward") { skipping.current = null; write(r, true); setPath(r); } }, 250);
        return;
      }
      skipping.current = null;
      write(r, true);
      setPath(r);
    };
    // Capture: runs before Next.js's own listener, so it can stop it.
    window.addEventListener("popstate", onPop, { capture: true });
    return () => window.removeEventListener("popstate", onPop, { capture: true });
  }, [write]);

  // When the state changes under the current screen (a demo button, cancelling a session…),
  // move to the screen it should be, without adding a history entry.
  const resolved = path === null ? null : resolve(path);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is outside React; keep both in step
    if (path !== null && resolved !== null && resolved !== path) { write(resolved, true); setPath(resolved); }
  }, [path, resolved, write]);

  const shown = path === null ? null : resolved;
  return <Ctx.Provider value={{ path: shown ?? "/", go, back }}>{children(shown)}</Ctx.Provider>;
}

/* State that survives a refresh in this tab (sessionStorage), and starts fresh in a new tab. */
export function loadSaved<T>(key: string): T | undefined {
  if (typeof window === "undefined") return undefined;
  try { const raw = window.sessionStorage.getItem(key); return raw ? (JSON.parse(raw) as T) : undefined; } catch { return undefined; }
}
export function save(key: string, value: unknown) {
  try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked: the app still works, a refresh just starts over */ }
}
export function useSaved<T>(key: string, value: T) {
  useEffect(() => { save(key, value); }, [key, value]);
}
