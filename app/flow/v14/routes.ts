// The student journey's addresses, and which of them can be shown for the current state.
import { isAnswered, questions } from "../v11/content";
import type { State } from "../v11/store";

export const hubPages = ["tasks", "courses", "jobs", "cv", "profile", "abroad"] as const;
export const abroadSubs = ["programs", "documents"] as const;

// Every address a student page can have (each is also built as a static page, so a refresh works).
export const studentPaths = [
  "/signup", "/book", "/book/counsellor", "/book/time", "/booked",
  ...questions.map((_, k) => `/questions/${k + 1}`), "/ready",
  "/hub", ...hubPages.map((p) => `/hub/${p}`), ...abroadSubs.map((s) => `/hub/abroad/${s}`),
];

type Flow = Pick<State, "account" | "unlocked" | "testDone" | "answers"> & { upcoming?: unknown };

const phaseOf = (f: Flow) => (!f.account ? "signup" : f.unlocked === null ? "pre" : "app");

// Where "start" leads for this state: the first screen still to do.
export function startPath(f: Flow) {
  const phase = phaseOf(f);
  if (phase === "signup") return "/signup";
  if (phase === "app") return "/hub";
  if (!f.upcoming) return "/book";
  return f.testDone ? "/ready" : "/booked";
}

// The path itself when it can be shown, otherwise where to go instead.
export function resolveStudent(path: string, f: Flow): string {
  if (path === "/") return "/";
  const phase = phaseOf(f);
  const parts = path.split("/").filter(Boolean);
  const ok = (() => {
    switch (parts[0]) {
      case "signup": return parts.length === 1 && phase !== "app";
      case "book": return phase === "pre" && !f.upcoming && (parts.length === 1 || (parts.length === 2 && ["counsellor", "time"].includes(parts[1])));
      case "booked": case "ready": return parts.length === 1 && phase === "pre" && !!f.upcoming;
      case "questions": {
        const n = Number(parts[1]);
        if (parts.length !== 2 || !Number.isInteger(n) || n < 1 || n > questions.length) return false;
        // A question can be opened once the ones before it are answered.
        return phase === "pre" && !!f.upcoming && questions.slice(0, n - 1).every((q) => isAnswered(q, f.answers));
      }
      case "hub": {
        if (phase !== "app") return false;
        if (parts.length === 1) return true;
        const page = parts[1];
        if (!(hubPages as readonly string[]).includes(page)) return false;
        const locked = ["courses", "jobs", "cv", "abroad"].includes(page) && !(f.unlocked ?? []).includes(page as "cv");
        if (locked) return false;
        if (parts.length === 2) return true;
        return page === "abroad" && parts.length === 3 && (abroadSubs as readonly string[]).includes(parts[2]);
      }
      default: return false;
    }
  })();
  return ok ? path : startPath(f);
}
