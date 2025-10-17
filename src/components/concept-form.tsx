import { useMemo } from "react";
import { Sparkles, Wand2, PenLine } from "lucide-react";

type ConceptFormProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  disabled?: boolean;
};

const SAMPLE_CONCEPTS = [
  "A mindful productivity guide for creative technologists",
  "The untold culinary history of orbiting space stations",
  "Raising empathetic leaders in the age of AI",
];

export function ConceptForm({
  value,
  onChange,
  onSubmit,
  isSubmitting,
  disabled,
}: ConceptFormProps) {
  const suggestions = useMemo(() => SAMPLE_CONCEPTS.slice(0, 3), []);

  return (
    <section className="glass-panel relative overflow-hidden p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/65 via-white/55 to-white/30" />
      <div className="relative flex flex-col gap-6">
        <header className="flex flex-wrap items-center gap-3">
          <div className="badge-soft">
            <Sparkles className="size-4 text-blue-600" />
            Give AuthorAI a concept
          </div>
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
            Outline &amp; Write
          </span>
        </header>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <label className="flex flex-col gap-2 sm:col-span-2">
            <span className="text-sm font-medium text-slate-600">
              Your story seed
            </span>
            <div className="group relative overflow-hidden rounded-3xl border border-white/70 bg-white/70 ring-2 ring-transparent transition focus-within:ring-blue-500">
              <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder="Describe the theme, perspective, or transformation you want this book to deliver."
                className="min-h-[140px] w-full resize-none bg-transparent p-5 text-base text-slate-900 outline-none placeholder:text-slate-400"
                disabled={disabled || isSubmitting}
              />
              <div className="absolute bottom-4 right-4 flex items-center gap-2 text-xs text-slate-400">
                <PenLine className="size-3.5" />
                AuthorAI drafts full chapters automatically.
              </div>
            </div>
          </label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {suggestions.map((concept) => (
                <button
                  key={concept}
                  type="button"
                  className="rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-blue-500 hover:text-blue-600"
                  onClick={() => onChange(concept)}
                  disabled={disabled || isSubmitting}
                >
                  {concept}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onSubmit}
              disabled={!value || isSubmitting || disabled}
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400/40"
            >
              {isSubmitting ? (
                <>
                  <span className="size-2 animate-pulse rounded-full bg-white" />
                  Crafting outline…
                </>
              ) : (
                <>
                  <Wand2 className="size-4" />
                  Generate outline
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

