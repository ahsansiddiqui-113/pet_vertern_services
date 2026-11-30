import type { Metadata, Viewport } from "next";
import { Geist, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { getLang } from "@/lib/lang";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const urdu = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--font-urdu" });

const TITLE = "PawCare — At-Home Pet Grooming & Food Delivery";
const DESC =
  "At-home pet grooming and same-day food delivery in your area. Book in under 60 seconds. Cash on delivery available.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE_NAME}` },
  description: DESC,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: SITE_NAME, title: TITLE, description: DESC, url: "/" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f766e" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} dir={lang === "ur" ? "rtl" : "ltr"} className={`${geist.variable} ${urdu.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
