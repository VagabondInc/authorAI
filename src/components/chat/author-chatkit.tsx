'use client';

import {
  ChatKit,
  useChatKit,
  type UseChatKitReturn,
} from "@openai/chatkit-react";
import clsx from "clsx";
import { BookOpen, CheckCircle2, Landmark, Loader2 } from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  ChapterDraft,
  OutlineChapter,
  OutlineResult,
} from "@/lib/agents/book-author";
import type { AuthorMessage } from "@/components/chat/message-types";

type AuthorChatKitProps = {
  busy?: boolean;
  onReady?: (chat: UseChatKitReturn) => void;
  className?: string;
  messages?: AuthorMessage[];
};

const DEVICE_STORAGE_KEY = "authorai-device-id";

const generateClientId = () => {
  try {
    const cryptoObj =
      typeof globalThis !== "undefined"
        ? // Safari 15 secure contexts expose crypto on window but not globalThis
          (globalThis.crypto ??
            (typeof window !== "undefined" ? window.crypto : undefined))
        : undefined;

    if (cryptoObj?.randomUUID) {
      return cryptoObj.randomUUID();
    }

    if (cryptoObj?.getRandomValues) {
      const bytes = cryptoObj.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0"));
      return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex
        .slice(6, 8)
        .join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
    }
  } catch {
    // ignore and fall through to Math.random fallback
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

async function requestClientSecret(deviceId: string) {
  const response = await fetch("/api/chatkit/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deviceId }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || "Unable to fetch ChatKit session.");
  }

  const { client_secret } = await response.json();

  if (!client_secret) {
    throw new Error("ChatKit session missing client_secret.");
  }

  return client_secret as string;
}

export function AuthorChatKit({
  busy,
  onReady,
  className,
  messages = [],
}: AuthorChatKitProps) {
  const [deviceId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = window.localStorage.getItem(DEVICE_STORAGE_KEY);
    if (stored) return stored;
    const id = generateClientId();
    window.localStorage.setItem(DEVICE_STORAGE_KEY, id);
    return id;
  });

  const api = useMemo(
    () => ({
      async getClientSecret(currentClientSecret: string | null) {
        if (currentClientSecret) {
          return currentClientSecret;
        }
        if (!deviceId) {
          throw new Error("Device id unavailable.");
        }
        return requestClientSecret(deviceId);
      },
    }),
    [deviceId],
  );

  const chat = useChatKit({
    api,
    theme: {
      colorScheme: "light",
      radius: "round",
      density: "spacious",
      typography: {
        baseSize: 16,
        fontFamily: "var(--font-geist-sans), -apple-system, sans-serif",
      },
      color: {
        accent: {
          primary: "#0a3cff",
          level: 2,
        },
      },
    },
    composer: {
      placeholder: "Describe how AuthorAI can help your book...",
    },
    header: {
      enabled: false,
    },
    history: {
      enabled: false,
    },
    startScreen: {
      greeting: "AuthorAI is preparing your book…",
    },
  });

  useEffect(() => {
    if (onReady) {
      onReady(chat);
    }
  }, [chat, onReady]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div
      className={clsx(
        "glass-panel relative flex min-h-[580px] flex-1 overflow-hidden",
        className,
      )}
    >
      <div
        ref={scrollRef}
        className="pointer-events-auto absolute inset-0 z-10 overflow-y-auto px-6 pb-20 pt-8"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
          {messages.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/60 bg-white/70 p-8 text-center text-sm text-slate-500 shadow-inner">
              Outline and chapters will appear here as AuthorAI progresses.
            </div>
          ) : (
            messages.map((message) => (
              <MessageCard key={message.id} message={message} />
            ))
          )}
        </div>
      </div>
      <ChatKit
        control={chat.control}
        className="h-full w-full opacity-0"
        aria-hidden
      />
      {busy && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-end p-6">
          <div className="flex items-center gap-3 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur">
            <Loader2 className="size-4 animate-spin" />
            Drafting chapters…
          </div>
        </div>
      )}
    </div>
  );
}

type MessageCardProps = {
  message: AuthorMessage;
};

function MessageCard({ message }: MessageCardProps) {
  if (message.kind === "outline") {
    return <OutlineMessageCard outline={message.outline} />;
  }
  return (
    <ChapterMessageCard
      totalChapters={message.totalChapters}
      chapterOutline={message.chapterOutline}
      draft={message.draft}
    />
  );
}

function OutlineMessageCard({ outline }: { outline: OutlineResult }) {
  return (
    <article className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-xl backdrop-blur-xl">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="badge-soft mb-2 inline-flex items-center gap-2">
            <Landmark className="size-4 text-blue-500" />
            Outline Locked
          </span>
          <h2 className="text-2xl font-semibold text-slate-900">
            {outline.book.title}
          </h2>
          <p className="text-sm text-slate-500">{outline.book.subtitle}</p>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.3em] text-slate-600">
          {outline.chapters.length} Chapters
        </div>
      </header>
      <ol className="mt-6 space-y-4">
        {outline.chapters.map((chapter) => (
          <li
            key={chapter.id}
            className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm transition hover:border-blue-500/60"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-blue-500/10 text-sm font-semibold text-blue-600">
                {chapter.number}
              </span>
              <div>
                <p className="text-base font-semibold text-slate-900">
                  {chapter.title}
                </p>
                <p className="text-xs text-slate-500">
                  {chapter.goal}
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm text-slate-600">{chapter.summary}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}

function ChapterMessageCard({
  totalChapters,
  chapterOutline,
  draft,
}: {
  totalChapters: number;
  chapterOutline: OutlineChapter;
  draft: ChapterDraft;
}) {
  return (
    <article className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-lg backdrop-blur-xl">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-lg font-semibold text-emerald-600">
            {chapterOutline.number}
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">
              Chapter {chapterOutline.number} of {totalChapters}
            </p>
            <h3 className="text-xl font-semibold text-slate-900">
              {draft.title}
            </h3>
            <p className="text-sm text-slate-500">{chapterOutline.goal}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600">
          <CheckCircle2 className="size-4" />
          Draft Complete
        </span>
      </header>
      <p className="mt-4 text-sm text-slate-600">{draft.summary}</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <InfoPanel
          title={draft.projects.label}
          icon={<BookOpen className="size-4 text-blue-500" />}
          items={draft.projects.items}
        />
        <InfoPanel
          title={draft.tips.label}
          icon={<BookOpen className="size-4 text-purple-500" />}
          items={draft.tips.items}
        />
        <InfoPanel
          title={draft.examples.label}
          icon={<BookOpen className="size-4 text-pink-500" />}
          items={draft.examples.items}
        />
      </div>

      <div className="mt-6 space-y-4">
        {draft.sections.map((section) => (
          <section
            key={section.id}
            className="rounded-2xl border border-white/70 bg-white/70 p-4 shadow-sm"
          >
            <h4 className="text-lg font-semibold text-slate-900">
              {section.header}
            </h4>
            <p className="text-sm font-medium text-slate-500">
              {section.subhead}
            </p>
          </section>
        ))}
      </div>
      <footer className="mt-4 text-xs text-slate-400">
        Outline goal: {chapterOutline.goal}
      </footer>
    </article>
  );
}

function InfoPanel({
  title,
  icon,
  items,
}: {
  title: string;
  icon: ReactNode;
  items: string[];
}) {
  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border border-white/70 bg-white/70 p-4 shadow-inner">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        {icon}
        {title}
      </div>
      <ul className="space-y-2 text-sm text-slate-600">
        {items.map((item, index) => (
          <li
            key={`${title}-${index}`}
            className="flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs leading-5"
          >
            <span className="mt-1 inline-flex size-1.5 rounded-full bg-slate-400" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
