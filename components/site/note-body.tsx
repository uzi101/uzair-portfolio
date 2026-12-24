import { Fragment } from "react";
import type { Block } from "@/lib/writing";

/** Inline markup: **bold** and `code`. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
          return (
            <code
              key={i}
              className="rounded border border-line bg-elevated/70 px-1 py-px font-mono text-[0.88em] text-term/90"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}

export function NoteBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => {
        if (b.type === "h") {
          return (
            <div key={i} className="flex items-center gap-4 pt-4">
              <h2 className="shrink-0 text-[15px] font-medium text-ink">
                <span className="text-term">## </span>
                {b.text}
              </h2>
              <div className="rule flex-1" />
            </div>
          );
        }
        if (b.type === "ul") {
          return (
            <ul key={i} className="space-y-2.5">
              {b.items.map((item, j) => (
                <li key={j} className="flex gap-2.5">
                  <span aria-hidden className="mt-[11px] size-1 shrink-0 rounded-full bg-term/50" />
                  <span className="prose-sans text-[15.5px] leading-[1.75] text-muted">
                    <Inline text={item} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="prose-sans text-[15.5px] leading-[1.8] text-muted">
            <Inline text={b.text} />
          </p>
        );
      })}
    </div>
  );
}
