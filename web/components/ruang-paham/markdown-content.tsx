import type { ReactNode } from "react";

interface MarkdownContentProps {
  content: string;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenPattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenPattern);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-[#111827] dark:text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={index} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="break-words rounded bg-[#f3f4f6] px-1.5 py-0.5 font-mono text-[13px] text-[#1e40af] dark:bg-muted dark:text-primary"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];
  let listType: "ul" | "ol" | null = null;

  const flushList = (keySuffix: number) => {
    if (listItems.length === 0 || !listType) {
      return;
    }
    const items = listItems.map((item, idx) => (
      <li key={idx} className="leading-relaxed">
        {renderInlineMarkdown(item)}
      </li>
    ));
    blocks.push(
      listType === "ul" ? (
        <ul
          key={`list-${keySuffix}`}
          className="my-2 list-disc space-y-1.5 pl-5 text-[#374151] dark:text-foreground/90"
        >
          {items}
        </ul>
      ) : (
        <ol
          key={`list-${keySuffix}`}
          className="my-2 list-decimal space-y-1.5 pl-5 text-[#374151] dark:text-foreground/90"
        >
          {items}
        </ol>
      )
    );
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(index);
      return;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (listType && listType !== "ul") {
        flushList(index);
      }
      listType = "ul";
      listItems.push(line.slice(2));
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listType && listType !== "ol") {
        flushList(index);
      }
      listType = "ol";
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(index);

    if (line.startsWith("### ")) {
      blocks.push(
        <h3
          key={index}
          className="mt-4 mb-1.5 text-[17px] font-bold tracking-tight text-[#374151] dark:text-foreground"
        >
          {renderInlineMarkdown(line.slice(4))}
        </h3>
      );
      return;
    }

    if (line.startsWith("## ")) {
      blocks.push(
        <h2
          key={index}
          className="mt-5 mb-2 text-[19px] font-bold tracking-tight text-[#374151] dark:text-foreground"
        >
          {renderInlineMarkdown(line.slice(3))}
        </h2>
      );
      return;
    }

    if (line.startsWith("# ")) {
      blocks.push(
        <h2
          key={index}
          className="mt-5 mb-2 text-[21px] font-bold tracking-tight text-[#111827] dark:text-foreground"
        >
          {renderInlineMarkdown(line.slice(2))}
        </h2>
      );
      return;
    }

    blocks.push(
      <p key={index} className="my-2 leading-relaxed text-[#4b5563] dark:text-foreground/90">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-1 text-[15px] break-words">{blocks}</div>;
}
