import LandingExperience from "../landing-experience";
import { studentPaths } from "../flow/v14/routes";

// Every inner address of the student journey (/signup, /book/time, /questions/3, /hub/courses…) is
// built as its own static page, so opening or refreshing one works on any host. Each page is the same
// app; it reads the address in the browser and shows that screen. Other addresses are 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return studentPaths.map((p) => ({ slug: p.split("/").filter(Boolean) }));
}

export default function StudentScreen() {
  return <LandingExperience heroVariant="career" hub="v14" deep />;
}
