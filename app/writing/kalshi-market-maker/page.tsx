import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/contact";
import { CommandPalette } from "@/components/site/command-palette";
import { profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Kalshi Market Maker (private)",
  description:
    "Low-latency C++ market-making engine on Linux. Architecture, latency design, and strategy are kept private. Reach out for specifics.",
};

export default function KalshiTeaser() {
  return (
    <>
      <Nav />
      <main className="relative z-10 mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-faint"
        >
          <Link href="/" className="inline-flex items-center gap-1.5 transition-colors hover:text-term">
            <span aria-hidden>←</span> back to home
          </Link>
          <Link
            href="/writing"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-term"
          >
            <span aria-hidden>←</span> all writing
          </Link>
        </nav>

        <article className="panel mt-6 overflow-hidden rounded-lg border border-line bg-raised/40">
          <div className="h-px bg-gradient-to-r from-term/60 via-term/20 to-transparent" />
          <div className="p-5 sm:p-10">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-faint">
              <span className="num">Nov 2026 – Present</span>
              <span className="rounded border border-line-strong/80 bg-elevated/60 px-1.5 py-px">
                C++, Linux
              </span>
              <span className="rounded-full border border-amber/30 bg-amber/10 px-2.5 py-0.5 text-[10.5px] text-amber">
                private
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[2rem]">
              Kalshi Market Maker
            </h1>
            <div className="rule mt-6" />
            <p className="prose-sans mt-8 text-[15.5px] leading-[1.8] text-muted">
              I&apos;m building a low-latency C++ market-making engine for Kalshi on Linux. I keep the
              latency architecture, execution design, and strategy private while it&apos;s active. If
              you&apos;re hiring for systems, infrastructure, or defense engineering roles—or just want to
              talk engineering specifics—reach out directly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={"mailto:" + profile.email}
                className="inline-flex items-center gap-1.5 rounded-md border border-term/30 bg-term/10 px-3.5 py-2 text-[12.5px] text-term transition-colors hover:bg-term/15"
              >
                email me <span aria-hidden>→</span>
              </a>
              <a
                href={profile.links.calendly}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border border-line-strong bg-elevated/60 px-3.5 py-2 text-[12.5px] text-ink transition-colors hover:border-term/40 hover:text-term"
              >
                book 30 min on Calendly <span aria-hidden>↗</span>
              </a>
            </div>
          </div>
        </article>
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
