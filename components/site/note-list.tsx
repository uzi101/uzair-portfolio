import Link from "next/link";
import { writing, type Note } from "@/lib/writing";

export function NoteRow({ note, index }: { note: Note; index: number }) {
  return (
    <li>
      <Link
        href={`/writing/${note.slug}`}
        className="panel group flex flex-col gap-3 overflow-hidden rounded-lg border border-line bg-raised/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised/70 sm:flex-row sm:items-start sm:gap-6 sm:p-0"
      >
        <span className="sr-only">Read: </span>
        <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:gap-6">
          <span className="num shrink-0 pt-1 text-[11px] text-term/70">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[15.5px] font-semibold tracking-tight text-ink transition-colors group-hover:text-term sm:text-base">
              {note.title}
            </h3>
            <p className="prose-sans mt-2 text-[13px] leading-relaxed text-muted">{note.summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-faint">
              <span className="num">{note.period}</span>
              {note.tags.map((t) => (
                <span key={t} className="rounded border border-line-strong/80 bg-elevated/60 px-1.5 py-px">
                  {t}
                </span>
              ))}
            </div>
          </div>
          <span
            aria-hidden
            className="hidden shrink-0 pt-1 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-term sm:block"
          >
            →
          </span>
        </div>
      </Link>
    </li>
  );
}

export function NoteList() {
  return (
    <ol className="space-y-4">
      {writing.map((n, i) => (
        <NoteRow key={n.slug} note={n} index={i} />
      ))}
      <PrivateTeaserRow index={writing.length} />
    </ol>
  );
}

export function PrivateTeaserRow({ index }: { index: number }) {
  return (
    <li>
      <Link
        href="/writing/kalshi-market-maker"
        className="panel group flex flex-col gap-3 overflow-hidden rounded-lg border border-dashed border-line-strong/70 bg-raised/20 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised/50"
      >
        <div className="flex flex-1 flex-col gap-3 p-5 sm:flex-row sm:gap-6">
          <span className="num shrink-0 pt-1 text-[11px] text-term/70">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="flex flex-wrap items-center gap-2 text-[15.5px] font-semibold tracking-tight text-ink transition-colors group-hover:text-term sm:text-base">
              Kalshi Market Maker
              <span className="rounded-full border border-amber/30 bg-amber/10 px-2 py-px text-[10.5px] font-normal text-amber">
                private
              </span>
            </h3>
            <p className="prose-sans mt-2 text-[13px] leading-relaxed text-muted">
              Low-latency C++ market-making engine on Linux. Architecture, latency design, and strategy
              are kept private. Reach out for specifics.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-faint">
              <span className="num">Nov 2026 – Present</span>
              <span className="rounded border border-line-strong/80 bg-elevated/60 px-1.5 py-px">C++</span>
              <span className="rounded border border-line-strong/80 bg-elevated/60 px-1.5 py-px">Linux</span>
            </div>
          </div>
          <span
            aria-hidden
            className="hidden shrink-0 pt-1 text-faint transition-all group-hover:translate-x-0.5 group-hover:text-term sm:block"
          >
            →
          </span>
        </div>
      </Link>
    </li>
  );
}
