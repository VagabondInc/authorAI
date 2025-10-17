export function Hero() {
  return (
    <section className="glass-panel relative overflow-hidden p-8 shadow-lg sm:p-12">
      <div className="badge-soft mb-6">
        <span className="size-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 shadow-sm" />
        Book AuthorAI Studio
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center">
        <div className="space-y-6">
          <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            <span className="gradient-text">Concept-to-Chapter</span>{" "}
            storytelling powered by OpenAI Agents.
          </h1>
          <p className="max-w-2xl text-lg leading-relaxed text-slate-600 sm:text-xl">
            Capture your spark of an idea and watch AuthorAI craft a cinematic
            outline, iterate on structure, and deliver polished chapters{" "}
            <span className="font-medium text-slate-900">
              live inside a collaborative chat.
            </span>
            .
          </p>
          <dl className="grid gap-6 sm:grid-cols-3">
            <div className="rounded-3xl border border-white/70 bg-white/60 p-6 shadow-inner">
              <dt className="text-sm font-medium text-slate-500">
                Outline to Chapter
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-slate-900">
                Automated loop
              </dd>
              <p className="mt-3 text-sm text-slate-500">
                Agents coordinate to set chapter counts, draft chapter flows,
                and track progress automatically.
              </p>
            </div>
            <div className="rounded-3xl border border-white/70 bg-white/60 p-6 shadow-inner">
              <dt className="text-sm font-medium text-slate-500">
                Chat-first Workflow
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-slate-900">
                ChatKit widgets
              </dd>
              <p className="mt-3 text-sm text-slate-500">
                Stay immersed in conversation while outline and chapter drafts
                appear inline as structured widgets.
              </p>
            </div>
            <div className="rounded-3xl border border-white/70 bg-white/60 p-6 shadow-inner">
              <dt className="text-sm font-medium text-slate-500">
                Apple-level Finish
              </dt>
              <dd className="mt-2 text-2xl font-semibold text-slate-900">
                Polished UI
              </dd>
              <p className="mt-3 text-sm text-slate-500">
                Soft glass panels, ambient gradients, and adaptive typography
                keep focus on your story.
              </p>
            </div>
          </dl>
        </div>
        <div className="glass-panel relative isolate flex h-full flex-col justify-between overflow-hidden p-6">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-400/10" />
          <header className="relative flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Outline Pipeline
            </span>
            <span className="rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white shadow-inner">
              Live
            </span>
          </header>
          <ul className="relative mt-6 space-y-4 text-sm text-slate-600">
            <li className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm">
              1. Capture your concept or prompt AuthorAI to explore a theme.
            </li>
            <li className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm">
              2. Outliner agent synthesizes arcs, sections, and learning goals.
            </li>
            <li className="rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-sm">
              3. Writer agent loops per chapter, validating clarity between
              drafts.
            </li>
          </ul>
          <footer className="relative mt-8 flex items-center justify-between text-xs text-slate-400">
            <span>Powered by Agents SDK + ChatKit</span>
            <span>Optimized for GPT-5</span>
          </footer>
        </div>
      </div>
    </section>
  );
}

