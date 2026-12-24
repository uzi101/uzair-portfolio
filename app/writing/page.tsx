import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/contact";
import { CommandPalette } from "@/components/site/command-palette";
import { NoteList } from "@/components/site/note-list";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Short engineering notes by Uzair Beg on Linux io_uring, a C++ market-making hot path, and JPEG decoding on a Jetson AGX Orin.",
};

export default function WritingIndex() {
  return (
    <>
      <Nav />
      <main className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-[12px] text-faint transition-colors hover:text-term"
        >
          <span aria-hidden>←</span> back to home
        </Link>
        <p className="text-[12px] text-faint">
          <span className="text-term">$</span> ls ~/writing
        </p>
        <div className="mt-4 flex items-center gap-4">
          <h1 className="shrink-0 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            <span className="text-term">/</span>writing
          </h1>
          <div className="rule mt-1 flex-1" />
        </div>
        <p className="prose-sans mt-4 max-w-2xl text-[15px] leading-relaxed text-muted">
          Short notes on the systems work: what the problem actually was, and what changed.
        </p>
        <div className="mt-12">
          <NoteList />
        </div>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-1.5 text-[12px] text-faint transition-colors hover:text-term"
        >
          <span aria-hidden>←</span> back to home
        </Link>
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
