"use client";

import { useState } from "react";
import { excerpt } from "@/lib/format";

const PREVIEW_LENGTH = 150;

export function StoryText({ story }: { story: string }) {
  const [expanded, setExpanded] = useState(false);
  const paragraphs = story
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const collapsible = story.replace(/\s+/g, " ").trim().length > PREVIEW_LENGTH;

  if (!collapsible) {
    return (
      <div className="mt-4 space-y-3 text-[17px] leading-[1.6] text-ink-soft">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-4">
      {expanded ? (
        <div className="space-y-3 text-[17px] leading-[1.6] text-ink-soft">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <p className="text-[17px] leading-[1.6] text-ink-soft">
          {excerpt(story, PREVIEW_LENGTH)}
        </p>
      )}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-ink underline underline-offset-4"
      >
        {expanded ? "Show less" : "Read more"}
      </button>
    </div>
  );
}
