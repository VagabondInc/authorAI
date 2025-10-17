import type {
  ChapterDraft,
  OutlineResult,
} from "@/lib/agents/book-author";
import { BookOpenCheck, LayoutList, TimerReset } from "lucide-react";

type StorySidebarProps = {
  outline?: OutlineResult | null;
  chapters?: Array<ChapterDraft | null>;
  activeChapterIndex?: number | null;
  loading?: boolean;
};

export function StorySidebar({
  outline,
  chapters = [],
  activeChapterIndex,
  loading,
}: StorySidebarProps) {
  const totalChapters = outline?.chapters.length ?? 0;
  const completed = chapters.filter(Boolean).length;

  return (
    <aside className="glass-panel relative flex min-h-[560px] flex-col gap-6 overflow-hidden p-6">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
            Story status
          </h2>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {outline?.book.title ?? "No outline yet"}
          </p>
          {outline?.book.subtitle && (
            <p className="text-sm text-slate-500">{outline.book.subtitle}</p>
          )}
        </div>
        <span className="rounded-full bg-slate-900/90 px-3 py-1 text-xs font-semibold text-white shadow">
          {completed}/{totalChapters || "—"} chapters
        </span>
      </header>

      <section className="space-y-4 text-sm text-slate-600">
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 p-3">
          <LayoutList className="size-4 text-blue-500" />
          <div className="flex flex-col">
            <span className="font-medium text-slate-900">
              Outline readiness
            </span>
            <span>
              {outline
                ? "Outline locked — review chapters below."
                : loading
                  ? "AuthorAI is preparing your outline…"
                  : "Provide a concept to generate the outline."}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 p-3">
          <BookOpenCheck className="size-4 text-purple-500" />
          <div className="flex flex-col">
            <span className="font-medium text-slate-900">
              Chapter progression
            </span>
            <span>
              {completed > 0
                ? `${completed} of ${totalChapters} drafted.`
                : "Chapters will appear here as the writer agent finishes."}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 p-3">
          <TimerReset className="size-4 text-rose-500" />
          <div className="flex flex-col">
            <span className="font-medium text-slate-900">
              Loop orchestration
            </span>
            <span>
              Writer agent loops automatically until every chapter completes.
            </span>
          </div>
        </div>
      </section>

      <div className="h-px bg-gradient-to-r from-transparent via-slate-200/60 to-transparent" />

      <div className="flex-1 space-y-3 overflow-auto pr-1">
        {outline ? (
          outline.chapters.map((chapter, index) => {
            const chapterDraft = chapters[index] ?? null;
            const isActive = index === activeChapterIndex;
            const isComplete = Boolean(chapterDraft);
            return (
              <div
                key={chapter.id}
                className={[
                  "rounded-2xl border border-white/70 bg-white/75 p-4 transition",
                  isComplete ? "shadow-sm" : "",
                  isActive ? "ring-2 ring-blue-500" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
                      Chapter {chapter.number}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">
                      {chapter.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {chapter.goal}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isComplete
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-slate-200 text-slate-500"
                    }`}
                  >
                    {isComplete ? "Complete" : "Pending"}
                  </span>
                </div>
                {chapterDraft && (
                  <p className="mt-3 line-clamp-3 text-sm text-slate-600">
                    {chapterDraft.summary}
                  </p>
                )}
              </div>
            );
          })
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-6 text-sm text-slate-500">
            Outline summary will appear here along with chapter progress once
            you submit a concept.
          </div>
        )}
      </div>
    </aside>
  );
}
