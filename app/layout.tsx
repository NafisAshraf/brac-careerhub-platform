import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export const metadata: Metadata = {
  metadataBase: new URL("https://careerhub.scholartrack.ai"),
  title: "BRAC Career Hub — আপনার পরবর্তী পদক্ষেপ এখান থেকেই",
  description: "ক্যারিয়ার অন্বেষণ করুন, চাকরির উপযোগী দক্ষতা গড়ুন এবং যাচাইকৃত সুযোগের সঙ্গে যুক্ত হোন।",
  icons: { icon: "/favicon.svg" },
  openGraph: { images: ["/og.jpg"] },
  other: { google: "notranslate" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // translate="no": browser auto-translate (Chrome/Google Translate) rewrites the page's text, and React
  // then crashes on its next update ("This page couldn't load"). The site has its own বাংলা/English toggle.
  return <html lang="bn" translate="no" className="notranslate"><body>{children}</body></html>;
}
