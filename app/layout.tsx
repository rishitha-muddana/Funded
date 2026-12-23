import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource-variable/instrument-sans/index.css";
import "./globals.css";
import { Mark } from "@/components/mark";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PUBLIC_SITE_URL || (process.env.NEXT_PUBLIC_BASE ? "https://rishitha-muddana.github.io" + process.env.NEXT_PUBLIC_BASE : "http://localhost:3000")),
  title: { default: "Funded: what companies pay people to do", template: "%s | Funded" },
  description: "Funded reads job ads to find work companies already pay for, then tests how much of it AI can do.",
  openGraph: { title: "Funded", description: "What companies pay people to do, and how much of it AI can handle.", images: ["/poster.jpg"] },
};
export const viewport: Viewport = { themeColor: "#1F3557" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/" className="brand"><Mark /> Funded</Link>
          <nav aria-label="Main">
            <Link href="/work">Kinds of work</Link>
            <Link href="/test/records">AI tests</Link>
            <Link href="/read">Read an ad</Link>
            <Link href="/how">How it works</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <p>Built by <a href="https://rishitha-muddana.github.io/">Rishitha Muddana</a>. <a href="https://github.com/rishitha-muddana/Funded">See the code on GitHub</a></p>
          <p>Job ads posted February 1 to September 30, 2025. Quotes link to their source where it's still online.</p>
        </footer>
      </body>
    </html>
  );
}
