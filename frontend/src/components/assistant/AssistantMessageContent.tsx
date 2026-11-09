"use client";

import Link from "next/link";
import React from "react";

/**
 * Hiển thị câu trả lời của trợ lý với định dạng markdown nhẹ (in đậm, gạch đầu dòng,
 * liên kết) mà không dùng dangerouslySetInnerHTML.
 */
export function AssistantMessageContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let ordered: string[] = [];

  const flushBullets = () => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`ul-${blocks.length}`} className="my-2 space-y-1.5 pl-1">
        {bullets.map((item, index) => (
          <li key={index} className="flex gap-2">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
            <span className="min-w-0 flex-1">{renderInline(item)}</span>
          </li>
        ))}
      </ul>,
    );
    bullets = [];
  };

  const flushOrdered = () => {
    if (!ordered.length) return;
    blocks.push(
      <ol key={`ol-${blocks.length}`} className="my-2 space-y-1.5 pl-1">
        {ordered.map((item, index) => (
          <li key={index} className="flex gap-2">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-sky text-[10px] font-bold text-brand">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">{renderInline(item)}</span>
          </li>
        ))}
      </ol>,
    );
    ordered = [];
  };

  const flushAll = () => {
    flushBullets();
    flushOrdered();
  };

  lines.forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line) {
      flushAll();
      return;
    }
    const bullet = line.match(/^[-•*]\s+(.*)$/);
    if (bullet) {
      flushOrdered();
      bullets.push(bullet[1]);
      return;
    }
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (numbered) {
      flushBullets();
      ordered.push(numbered[1]);
      return;
    }
    flushAll();
    const heading = line.match(/^#{1,4}\s+(.*)$/);
    if (heading) {
      blocks.push(
        <p key={`h-${blocks.length}`} className="mt-3 mb-1 font-bold text-ink">
          {renderInline(heading[1])}
        </p>,
      );
      return;
    }
    blocks.push(
      <p key={`p-${blocks.length}`} className="my-1.5 leading-relaxed">
        {renderInline(line)}
      </p>,
    );
  });
  flushAll();

  return <div className="text-[13.5px] text-ink-soft">{blocks}</div>;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={`b-${match.index}`} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      nodes.push(
        <em key={`i-${match.index}`} className="italic text-ink-soft">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={`c-${match.index}`}
          className="rounded bg-slate-100 px-1 py-0.5 text-[12.5px] text-ink"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const [, label, href] = link;
        if (href.startsWith("/")) {
          nodes.push(
            <Link
              key={`l-${match.index}`}
              href={href}
              className="font-semibold text-brand underline-offset-2 hover:underline"
            >
              {label}
            </Link>,
          );
        } else {
          nodes.push(
            <a
              key={`l-${match.index}`}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline-offset-2 hover:underline"
            >
              {label}
            </a>,
          );
        }
      } else {
        nodes.push(token);
      }
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}
