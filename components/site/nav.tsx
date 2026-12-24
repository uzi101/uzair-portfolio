"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "work", label: "experience" },
  { id: "projects", label: "projects" },
  { id: "writing", label: "writing" },
  { id: "about", label: "about" },
  { id: "contact", label: "contact" },
];

export function Nav() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const [current, setCurrent] = useState("work");
  const [scrolled, setScrolled] = useState(false);

  // IntersectionObserver instead of a scroll listener: the browser does the math
  // off the main thread and we only set state when the active section actually changes.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setCurrent(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 },
    );

    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    const sentinel = document.getElementById("top-sentinel");
    if (!sentinel) return;
    const observer = new IntersectionObserver(
      ([entry]) => setScrolled(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "border-b border-line bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
        <a
          href={onHome ? "#top" : "/"}
          className="group flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-ink"
        >
          <span className="text-term">~/</span>
          <span>uzair-beg</span>
          <span className="h-4 w-[7px] animate-caret bg-term" aria-hidden />
        </a>

        <ul className="flex items-center gap-0 sm:gap-2">
          {SECTIONS.map((s) => {
            const active =
              s.id === "writing"
                ? pathname.startsWith("/writing")
                : onHome && current === s.id;
            return (
            <li key={s.id}>
              <Link
                href={s.id === "writing" ? "/writing" : onHome ? "#" + s.id : "/#" + s.id}
                aria-current={active ? "true" : undefined}
                className={`relative block px-1 py-1.5 text-[10.5px] transition-colors sm:px-3 sm:text-xs ${
                  active ? "text-term" : "text-faint hover:text-ink"
                }`}
              >
                <span className="hidden sm:inline">{active ? "› " : "  "}</span>
                {s.label}
              </Link>
            </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
