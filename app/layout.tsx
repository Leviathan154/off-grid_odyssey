import type { Metadata } from "next";
import { Special_Elite, Caveat, Cinzel, Courier_Prime } from "next/font/google";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

const typewriter = Special_Elite({ variable: "--font-typewriter", weight: "400", subsets: ["latin"] });
const hand = Caveat({ variable: "--font-hand", subsets: ["latin"] });
const classical = Cinzel({ variable: "--font-classical", subsets: ["latin"], weight: ["500", "700", "900"] });
const mono = Courier_Prime({ variable: "--font-mono", weight: ["400", "700"], subsets: ["latin"] });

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
