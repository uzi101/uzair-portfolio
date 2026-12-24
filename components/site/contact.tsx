import Link from "next/link";
import { profile } from "@/lib/content";
import { Section } from "./primitives";

const CHANNELS = [
  { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "Phone", value: profile.phone, href: `tel:${profile.phone.replace(/\D/g, "")}` },
  { label: "Calendly", value: "Let\u2019s chat \u2014 30 min", href: profile.links.calendly, external: true },
  { label: "LinkedIn", value: "uzair-beg", href: profile.links.linkedin, external: true },
  { label: "GitHub", value: `@${profile.handle}`, href: profile.links.github, external: true },
  { label: "Based in", value: profile.location, href: null },
];

export function Contact() {
  return (
    <Section
      id="contact"
      index="05"
      title="contact"
      kicker="Seeking work that excites me. The 30-minute link is the fastest way in."
    >
      <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((c) => {
          const body = (
            <>
              <span>
                <span className="eyebrow block">{c.label}</span>
                <span className="mt-1.5 block text-[13.5px] text-ink transition-colors group-hover:text-term">
                  {c.value}
                </span>
              </span>
              {c.href && (
                <span className="text-faint transition-all group-hover:translate-x-0.5 group-hover:text-term">
                  ↗
                </span>
              )}
            </>
          );
          return c.href ? (
            <a
              key={c.label}
              href={c.href}
              {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex items-center justify-between gap-4 bg-bg px-5 py-5 transition-colors hover:bg-raised"
            >
              {body}
            </a>
          ) : (
            <div
              key={c.label}
              className="group flex items-center justify-between gap-4 bg-bg px-5 py-5"
            >
              {body}
            </div>
          );
        })}
      </div>
    </Section>
  );
}

const FOOTER_LINKS = [
  { label: "email", value: profile.email, href: `mailto:${profile.email}` },
  { label: "phone", value: profile.phone, href: `tel:${profile.phone.replace(/\D/g, "")}` },
  { label: "calendly", value: "30 min chat", href: profile.links.calendly, external: true },
  { label: "linkedin", value: "uzair-beg", href: profile.links.linkedin, external: true },
  { label: "github", value: `@${profile.handle}`, href: profile.links.github, external: true },
];

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-line">
      <div className="mx-auto max-w-5xl px-5 py-8 text-[11px] text-faint sm:px-8">
        <nav aria-label="Contact" className="mb-5 flex flex-wrap gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((l) => (
            <a
              key={l.label}
              href={l.href}
              {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group inline-flex items-baseline gap-1.5 transition-colors hover:text-term"
            >
              <span className="text-term/70">$</span>
              <span className="text-faint">{l.label}</span>
              <span className="text-muted transition-colors group-hover:text-term">{l.value}</span>
            </a>
          ))}
          <Link
            href="/#contact"
            className="inline-flex items-baseline gap-1.5 transition-colors hover:text-term"
          >
            <span className="text-term/70">›</span> contact
          </Link>
        </nav>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Uzair Beg — built with Next.js, typed by hand.</p>
          <p className="text-term/60">
            {'{ "status": "open_to_work", "response_time": "< 24h" }'}
          </p>
        </div>
      </div>
    </footer>
  );
}
