import React from "react";

interface MarkdownContentProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-[var(--ink-900)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushUnordered = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="my-4 list-disc space-y-2 pl-6 text-[var(--ink-700)]">
        {listItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>,
    );
    listItems = [];
  };

  const flushOrdered = (keyPrefix: number) => {
    if (orderedItems.length === 0) return;
    blocks.push(
      <ol
        key={`ol-${keyPrefix}`}
        className="my-4 list-decimal space-y-2 pl-6 text-[var(--ink-700)]"
      >
        {orderedItems.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ol>,
    );
    orderedItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushUnordered(index);
      flushOrdered(index);
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushOrdered(index);
      listItems.push(line.slice(2));
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.+)$/);
    if (orderedMatch) {
      flushUnordered(index);
      orderedItems.push(orderedMatch[1]);
      return;
    }

    flushUnordered(index);
    flushOrdered(index);

    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={index}
          className="mt-6 mb-2 font-display text-lg font-bold text-[var(--navy-900)]"
        >
          {renderInline(line.slice(4))}
        </h3>,
      );
      return;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={index}
          className="mt-8 mb-3 font-display text-xl font-semibold tracking-[-0.02em] text-[var(--navy-900)] sm:text-2xl"
        >
          {renderInline(line.slice(3))}
        </h2>,
      );
      return;
    }

    if (line.startsWith("> ")) {
      blocks.push(
        <blockquote
          key={index}
          className="my-5 rounded-2xl bg-[var(--surface-slate)] px-5 py-4 text-sm leading-relaxed text-[var(--ink-700)]"
        >
          {renderInline(line.slice(2))}
        </blockquote>,
      );
      return;
    }

    blocks.push(
      <p key={index} className="my-3.5 leading-relaxed text-[var(--ink-700)]">
        {renderInline(line)}
      </p>,
    );
  });

  flushUnordered(lines.length);
  flushOrdered(lines.length);

  return <div className="text-base">{blocks}</div>;
}
