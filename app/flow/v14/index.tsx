"use client";
// v14 · Two parts after the landing page:
// 1. The questionnaire flow: v11's (Bangla first) — sign up, pick a counsellor and a time, the
//    five questions, then wait for the meeting.
// 2. The SaaS platform, opened by the counsellor: v4's layout and look, with a simpler home
//    (session, last notes, session history), no separate sessions page, a friendlier task list,
//    and v11's course and job cards.
// Every screen has its own address (see ./routes.ts), so Back, Forward and refresh work.
import { useEffect } from "react";
import Image from "next/image";
import { useL } from "../v11/lang";
import { useHub } from "../v11/store";
import { Book, Confirmed, Questions, Ready, Signup, Stepper, type Stage } from "../v11/pre";
import { Bell, LangToggle } from "../v11/ui";
import { useNav } from "../nav";
import { DemoPanel } from "./demo";
import { Saas } from "./saas";
import { startPath } from "./routes";
import "../flow.css";
import "../v4.css";
import "../guide.css";
import "../v11/v11.css";
import "./v14.css";

/* After a day is picked, bring its times into view (on a phone they start below the fold).
   Done here so the shared day/time picker stays as it is for earlier versions. */
function toTimes(e: React.MouseEvent) {
  if (!(e.target as HTMLElement).closest(".fl-days button")) return;
  setTimeout(() => {
    const times = document.querySelector<HTMLElement>(".v14-pre .fl-times");
    if (!times) return;
    const bar = document.querySelector<HTMLElement>(".v14-pre .fl-bar")?.offsetHeight ?? 0;
    const r = times.getBoundingClientRect();
    if (r.top > bar && r.bottom < window.innerHeight - 140) return; // already fully in view
    window.scrollTo({ top: window.scrollY + r.top - bar - 12, behavior: "smooth" });
  }, 60);
}

const stageOf: Record<string, Stage> = { "/book": "intro", "/book/counsellor": "who", "/book/time": "when" };
const pathOf: Record<Stage, string> = { intro: "/book", who: "/book/counsellor", when: "/book/time" };

export function V14({ exit }: { exit: () => void }) {
  const flow = useHub();
  const { lang } = useL();
  const { path, go } = useNav();
  useEffect(() => { if (!path.startsWith("/book") && !path.startsWith("/questions")) window.scrollTo({ top: 0 }); }, [path]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  if (path.startsWith("/hub")) return <Saas exit={exit} />;
  const screen = path.split("/")[1];
  const q = screen === "questions" ? Number(path.split("/")[2]) - 1 : 0;
  const step = screen === "signup" || screen === "book" ? 1 : screen === "ready" ? 3 : 2;
  return <div className="fl v4 v11 v14-pre" onClick={toTimes}>
    <header className="fl-bar">
      <button className="fl-logo" onClick={exit} aria-label="BRAC Career Hub"><Image src="/careerhub-logo.png" width={74} height={51} alt="BRAC Career Hub" /></button>
      <div className="fl-bar-mid">{screen !== "signup" && <Stepper step={step} formDue={screen === "ready" && !flow.testDone} />}</div>
      <div className="fl-bar-end"><LangToggle /><Bell onGo={() => go(startPath(flow))} /></div>
    </header>
    {screen === "signup" && <Signup prefill onDone={() => go("/book")} />}
    {screen === "book" && <Book stage={stageOf[path] ?? "intro"} onStage={(s) => go(pathOf[s])} onBooked={() => go("/booked")} />}
    {screen === "booked" && <Confirmed fresh onNext={() => go("/questions/1")} onLater={() => go("/ready")} />}
    {screen === "questions" && <Questions index={q} onIndex={(n) => go(`/questions/${n + 1}`)} onDone={() => go("/ready")} />}
    {screen === "ready" && <Ready onEdit={() => go("/questions/1")} />}
    <DemoPanel />
  </div>;
}
