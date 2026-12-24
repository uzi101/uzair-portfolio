import Link from "next/link";
import { Section } from "./primitives";
import { NoteList } from "./note-list";

export function Writing() {
  return (
    <Section id="writing" index="03" title="writing" kicker="Short notes on the systems work.">
      <NoteList />
      <Link
        href="/writing"
        className="mt-6 inline-flex items-center gap-1.5 text-[12px] text-term/80 transition-colors hover:text-term"
      >
        all notes <span aria-hidden>→</span>
      </Link>
    </Section>
  );
}
