import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

// Fonts are self-hosted (latin subset, from Google Fonts, SIL Open Font License) so builds
// don't depend on reaching fonts.googleapis.com.
const typewriter = localFont({ variable: "--font-typewriter", src: "./fonts/SpecialElite-Regular.woff2", weight: "400" });
const hand = localFont({ variable: "--font-hand", src: "./fonts/Caveat.woff2", weight: "400 700" });
const classical = localFont({ variable: "--font-classical", src: "./fonts/Cinzel.woff2", weight: "400 900" });
const mono = localFont({
  variable: "--font-mono",
  src: [
    { path: "./fonts/CourierPrime-Regular.woff2", weight: "400" },
    { path: "./fonts/CourierPrime-Bold.woff2", weight: "700" },
  ],
});

export const metadata: Metadata = {
  title: { default: "Off-Grid Odyssey", template: "%s · Off-Grid Odyssey" },
  description: "An alternate reality game. Recover Project Penelope. Find Odysseus. Look a little closer.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-act="1" className={`${typewriter.variable} ${hand.variable} ${classical.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <div className="flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
