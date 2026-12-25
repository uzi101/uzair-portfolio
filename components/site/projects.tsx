import Link from "next/link";
import { projects, type Project } from "@/lib/content";
import { writing } from "@/lib/writing";
import { Chip, Section } from "./primitives";

const TONE = {
  live: "border-term/30 bg-term/10 text-term",
  amber: "border-amber/30 bg-amber/10 text-amber",
  muted: "border-line-strong bg-elevated text-faint",
} as const;

export function Projects() {
  return (
    <Section
      id="projects"
      index="02"
      title="projects"
      kicker="Systems and open-source work."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {projects.map((p) => (
          <Card key={p.name} project={p} />
        ))}
      </div>
    </Section>
  );
}

function Card({ project: p }: { project: Project }) {
  const note = writing.find((w) => w.project === p.name);
  return (
    <article className="panel group relative flex flex-col overflow-hidden rounded-lg border border-line bg-raised/40 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:bg-raised/70">
      {p.teaser && (
        <Link
          href={p.teaser}
          aria-label={p.name + ": private, contact for specifics"}
          className="absolute inset-0 z-10"
        />
      )}
      <div className="h-px bg-line transition-colors duration-200 group-hover:bg-term/40" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-ink">
              {p.href ? (
                <a
                  href={p.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-term"
                >
                  {p.name}{" "}
                  <span className="text-faint transition-colors group-hover:text-term">↗</span>
                </a>
              ) : (
                p.name
              )}
            </h3>
            <p className="mt-1 text-[11.5px] text-faint">
              {p.kind} <span className="text-line-strong">·</span> {p.period}
            </p>
          </div>
          {p.status && (
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] ${TONE[p.status.tone]}`}
            >
              {p.status.label}
            </span>
          )}
        </div>
        <p className="prose-sans mt-3.5 flex-1 text-[13px] leading-relaxed text-muted">{p.blurb}</p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {p.stack.map((t) => (
            <Chip key={t}>{t}</Chip>
          ))}
        </div>
        {note && (
          <Link
            href={`/writing/${note.slug}`}
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] text-term/80 transition-colors hover:text-term"
          >
            read the note <span aria-hidden>→</span>
          </Link>
        )}
        {p.teaser && (
          <Link
            href={p.teaser}
            className="relative z-20 mt-4 inline-flex items-center gap-1.5 text-[12px] text-term/80 transition-colors hover:text-term"
          >
            private · contact for specifics <span aria-hidden>→</span>
          </Link>
        )}
      </div>
    </article>
  );
}
