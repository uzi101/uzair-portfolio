import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/contact";
import { CommandPalette } from "@/components/site/command-palette";
import { NoteBody } from "@/components/site/note-body";
import { getNote, writing } from "@/lib/writing";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return writing.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.summary,
    openGraph: { type: "article", title: note.title, description: note.summary },
  };
}

export default async function NotePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const i = writing.findIndex((n) => n.slug === slug);
  const next = writing[(i + 1) % writing.length];

  return (
    <>
      <Nav />
      <main className="relative z-10 mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-faint">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-term"
          >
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
              <span className="num">{note.period}</span>
              {note.tags.map((t) => (
                <span
                  key={t}
                  className="rounded border border-line-strong/80 bg-elevated/60 px-1.5 py-px"
                >
                  {t}
                </span>
              ))}
            </div>
            <h1 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-[2rem]">
              {note.title}
            </h1>
            <div className="rule mt-6" />
            <div className="mt-8">
              <NoteBody blocks={note.body} />
            </div>
            {(note.link || note.links) && (
              <div className="mt-10 flex flex-wrap gap-3">
                {[...(note.link ? [note.link] : []), ...(note.links ?? [])].map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-term/30 bg-term/10 px-3 py-2 text-[12.5px] text-term transition-colors hover:bg-term/15"
                  >
                    {l.label} <span aria-hidden>↗</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </article>

        {next && next.slug !== note.slug && (
          <Link
            href={`/writing/${next.slug}`}
            className="group mt-8 flex items-center justify-between gap-4 rounded-lg border border-line bg-raised/30 px-5 py-4 transition-colors hover:border-line-strong"
          >
            <span className="min-w-0">
              <span className="eyebrow block">next note</span>
              <span className="mt-1 block text-[13.5px] text-ink transition-colors group-hover:text-term">
                {next.title}
              </span>
            </span>
            <span aria-hidden className="text-faint transition-colors group-hover:text-term">
              →
            </span>
          </Link>
        )}
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
