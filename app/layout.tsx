import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "PoE2 Build Toolkit | Build Copilot, Journey & DPS Simulator",
  description: "Plan Path of Exile 2 starter builds with build templates, a rule-based copilot, a 7-day beginner journey, and DPS/defense simulator tools.",
  keywords: "poe2 build toolkit, path of exile 2 build copilot, poe2 dps calculator, poe2 beginner guide",
  openGraph: {
    title: "PoE2 Build Toolkit | Build Copilot, Journey & DPS Simulator",
    description: "Starter build templates, rule-based recommendations, league migration notes, and DPS/defense simulator tools for Path of Exile 2.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        <Navbar />
        <main style={{ paddingTop: '72px' }}>
          {children}
        </main>
        <footer className="border-t mt-16 py-8 text-center text-sm" style={{ borderColor: '#2a2a3a', color: '#6b6b8a' }}>
          <div className="max-w-6xl mx-auto px-4">
            <p>PoE2 Calculator is a fan-made tool. Path of Exile 2 is owned by Grinding Gear Games.</p>
            <p className="mt-2">
              <Link href="/guides" className="hover:text-amber-400 mr-4">Guides</Link>
              <Link href="/builds" className="hover:text-amber-400 mr-4">Builds</Link>
              <Link href="/calculator" className="hover:text-amber-400">Calculator</Link>
            </p>
            <p className="mt-2">{SITE_NAME} uses cached poe.ninja and poe2db source data for transparent build archetypes.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
