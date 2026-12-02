// The counsellor portal's addresses, and which of them can be shown.
import { students } from "./db";

export const sections = ["profile", "sessions", "courses", "jobs", "tasks", "summary", "access"] as const;

// Every inner address (each is also built as a static page, so a refresh works).
export const counselorPaths = [
  "/counselor/today", "/counselor/students", "/counselor/calendar",
  ...students.flatMap((s) => [`/counselor/students/${s.id}`, ...sections.slice(1).map((x) => `/counselor/students/${s.id}/${x}`)]),
];

export function resolveCounselor(path: string, signedIn: boolean): string {
  if (!signedIn) return "/counselor"; // signed out: only the sign-in page
  if (path === "/counselor") return "/counselor/today";
  const [, , part, id, sec, extra] = path.split("/");
  if (["today", "students", "calendar"].includes(part) && !id) return path;
  if (part === "students" && students.some((s) => s.id === id) && !extra && (!sec || (sections as readonly string[]).includes(sec)))
    return sec === "profile" ? `/counselor/students/${id}` : path;
  return "/counselor/today";
}
