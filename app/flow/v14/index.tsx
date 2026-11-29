"use client";
// v14 · Two parts after the landing page:
// 1. The questionnaire flow: v11's (Bangla first) — sign up, pick a counsellor and a time, the
//    five questions, then wait for the meeting.
// 2. The SaaS platform, opened by the counsellor: v4's layout and look, with a simpler home
//    (session, last notes, session history), no separate sessions page, a friendlier task list,
//    and v11's course and job cards.
import { useEffect, useState } from "react";
import Image from "next/image";
import { LangProvider, useL } from "../v11/lang";
import { Store, useHub } from "../v11/store";
import { Book, Confirmed, Questions, Ready, Signup, Stepper } from "../v11/pre";
import { Bell, LangToggle } from "../v11/ui";
import { DemoPanel } from "./demo";
import { Saas } from "./saas";
import "../flow.css";
import "../v4.css";
import "../guide.css";
import "../v11/v11.css";
import "./v14.css";

export default function HubV14({ exit }: { active: boolean; exit: () => void }) {
  return <LangProvider><Store><V14 exit={exit} /></Store></LangProvider>;
}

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

function V14({ exit }: { exit: () => void }) {
  const flow = useHub();
  const { lang } = useL();
  const [view, setView] = useState<"auto" | "confirmed" | "questions">("auto");
  const [skipped, setSkipped] = useState(false);
  const booked = !!flow.upcoming;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [view, flow.phase, booked]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  if (flow.phase === "app") return <Saas exit={exit} />;
  const later = skipped && !flow.testDone;
  const step = !flow.upcoming ? 1 : view === "questions" || (!flow.testDone && !later) ? 2 : 3;
  const screen = flow.phase === "signup" ? "signup" : !flow.upcoming ? "book" : view === "questions" ? "questions" : (view === "confirmed" && !later) || (!flow.testDone && !later) ? "confirmed" : "ready";
  return <div className="fl v4 v11 v14-pre" onClick={toTimes}>
    <header className="fl-bar">
      <button className="fl-logo" onClick={exit} aria-label="BRAC Career Hub"><Image src="/careerhub-logo.png" width={74} height={51} alt="BRAC Career Hub" /></button>
      <div className="fl-bar-mid">{flow.phase !== "signup" && <Stepper step={step} formDue={later && step === 3} />}</div>
      <div className="fl-bar-end"><LangToggle /><Bell onGo={() => setView("auto")} /></div>
    </header>
    {screen === "signup" && <Signup prefill />}
    {screen === "book" && <Book onBooked={() => setView("confirmed")} />}
    {screen === "confirmed" && <Confirmed fresh={view === "confirmed"} onNext={() => setView("questions")} onLater={() => { setSkipped(true); setView("auto"); }} />}
    {screen === "questions" && <Questions onDone={() => setView("auto")} />}
    {screen === "ready" && <Ready onEdit={() => setView("questions")} />}
    <DemoPanel />
  </div>;
}
