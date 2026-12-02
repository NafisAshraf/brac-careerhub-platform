import type { Metadata } from "next";
import CounselorV3 from "../v3/desk";
import { counselorPaths } from "../v3/routes";

// Every inner address of the counsellor portal (/counselor/today, /counselor/students/ayesha/tasks…)
// is built as its own static page, so opening or refreshing one works on any host.
export const metadata: Metadata = { title: "Counsellor portal · BRAC Career Hub", robots: { index: false } };
export const dynamicParams = false;
export function generateStaticParams() {
  return counselorPaths.map((p) => ({ slug: p.split("/").slice(2) }));
}

export default function CounselorScreen() {
  return <CounselorV3 deep />;
}
