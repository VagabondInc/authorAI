"use client";

import { Loader2, Sparkles } from "lucide-react";

import type {
  ChapterDraft,
  OutlineResult,
} from "@/lib/agents/book-author";
import { ThemeToggle } from "@/components/theme-toggle";

type ChatHeaderProps = {
  concept: string;
  outline: OutlineResult | null;
  chapters: Array<ChapterDraft | null>;
  loading: boolean;
};

const badgeClass =
  "inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-xs font-medium text-slate-600 shadow-sm";

export function ChatHeader({ concept, outline, chapters, loading }: ChatHeaderProps) {
  const totalChapters = outline?.chapters.length ?? 0;
  const completedChapters = chapters.filter(Boolean).length;
  const outlineReady = Boolean(outline);

  return (
    <header className="glass-panel flex flex-col gap-4 px-6 py-5 md:flex-row md:items-center md:justify-between">
      <div className="space-y-2">
        <div className="badge-soft w-max">
          <Sparkles className="size-4 text-blue-500" />
          AuthorAI Studio
        </div>
        <h1 className="text-balance text-3xl font-semibold text-slate-900 sm:text-4xl">
          Live Book Builder
        </h1>
        <p className="max-w-xl text-sm text-slate-500 sm:text-base">
          Crafting chapters for
          <span className="ml-2 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white">
            {concept.trim() || "Untitled Concept"}
          </span>
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className={badgeClass}>
          <span className="inline-flex size-2 rounded-full bg-emerald-500" />
          {loading ? "Agents running" : "Workflow synced"}
          {loading && <Loader2 className="size-3 animate-spin text-slate-500" />}
        </div>
        <div className={badgeClass}>
          Outline
          <span className="rounded-full bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
            {outlineReady ? "Ready" : "Pending"}
          </span>
        </div>
        <div className={badgeClass}>
          Chapters
          <span className="rounded-full bg-slate-900/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white">
            {completedChapters}/{totalChapters || "–"}
          </span>
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}
