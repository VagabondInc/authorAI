'use client';

import type { UseChatKitReturn } from "@openai/chatkit-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ChatHeader } from "@/components/chat/chat-header";
import { AuthorChatKit } from "@/components/chat/author-chatkit";
import type { AuthorMessage } from "@/components/chat/message-types";
import { ConceptForm } from "@/components/concept-form";
import { Hero } from "@/components/hero";
import type {
  AuthorWorkflowEvent,
  ChapterDraft,
  OutlineResult,
} from "@/lib/agents/book-author";

type ChapterState = Array<ChapterDraft | null>;

type ParsedEvent = {
  event: string;
  data: string;
};

const parseSseChunk = (chunk: string): ParsedEvent => {
  const lines = chunk.split("\n");
  let event = "message";
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      event = line.slice(6).trim();
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trim());
    }
  }

  return {
    event,
    data: dataLines.join("\n"),
  };
};

type Stage = "intro" | "chat";

export function AuthorExperience() {
  const [concept, setConcept] = useState("");
  const [loading, setLoading] = useState(false);
  const [outline, setOutline] = useState<OutlineResult | null>(null);
  const [chapters, setChapters] = useState<ChapterState>([]);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage>("intro");
  const [pendingPrompt, setPendingPrompt] = useState<string | null>(null);
  const [messages, setMessages] = useState<AuthorMessage[]>([]);
  const [completionPayload, setCompletionPayload] = useState<{
    outline: OutlineResult;
    chapters: ChapterDraft[];
  } | null>(null);
  const [savedBookId, setSavedBookId] = useState<string | null>(null);

  const controllerRef = useRef<AbortController | null>(null);
  const [chatInstance, setChatInstance] = useState<UseChatKitReturn | null>(null);

  const resetWorkflowState = useCallback(() => {
    setOutline(null);
    setChapters([]);
    setMessages([]);
    setCompletionPayload(null);
    setSavedBookId(null);
  }, []);

  const handleWorkflowEvent = useCallback((event: AuthorWorkflowEvent) => {
    if (event.type === "outline") {
      setOutline(event.outline);
      setChapters(new Array(event.outline.chapters.length).fill(null));
      setMessages((prev) => [
        ...prev,
        {
          id: `outline-${Date.now()}`,
          kind: "outline",
          outline: event.outline,
          timestamp: new Date().toISOString(),
        },
      ]);
      return;
    }

    if (event.type === "chapter") {
      setChapters((prev) => {
        const next = [...prev];
        next[event.chapterIndex] = event.draft;
        return next;
      });
      setMessages((prev) => {
        const next = prev.filter(
          (message) =>
            !(
              message.kind === "chapter" &&
              message.chapterIndex === event.chapterIndex
            ),
        );
        next.push({
          id: `chapter-${event.chapterIndex}-${Date.now()}`,
          kind: "chapter",
          chapterIndex: event.chapterIndex,
          totalChapters: event.totalChapters,
          chapterOutline: event.chapterOutline,
          draft: event.draft,
          timestamp: new Date().toISOString(),
        });
        return next;
      });
      return;
    }

    if (event.type === "complete") {
      setLoading(false);
       setCompletionPayload({
        outline: event.outline,
        chapters: event.chapters,
      });
    }
  }, []);

  const processBuffer = useCallback(
    (
      bufferRef: { current: string },
      incoming: string,
      { flush = false }: { flush?: boolean } = {},
    ) => {
      bufferRef.current += incoming;
      let boundary = bufferRef.current.indexOf("\n\n");

      while (boundary !== -1) {
        const rawEvent = bufferRef.current.slice(0, boundary);
        bufferRef.current = bufferRef.current.slice(boundary + 2);

        if (rawEvent.trim().length) {
          const parsed = parseSseChunk(rawEvent);

          if (parsed.event === "message" && parsed.data) {
            const payload = JSON.parse(parsed.data) as AuthorWorkflowEvent;
            handleWorkflowEvent(payload);
          } else if (parsed.event === "error" && parsed.data) {
            const detail = JSON.parse(parsed.data) as { message?: string };
            throw new Error(detail.message ?? "Workflow error");
          } else if (parsed.event === "done") {
            setLoading(false);
          }
        }

        boundary = bufferRef.current.indexOf("\n\n");
      }

      if (flush && bufferRef.current.trim().length) {
        const parsed = parseSseChunk(bufferRef.current);
        bufferRef.current = "";
        if (parsed.event === "message" && parsed.data) {
          const payload = JSON.parse(parsed.data) as AuthorWorkflowEvent;
          handleWorkflowEvent(payload);
        }
      }
    },
    [handleWorkflowEvent],
  );

  const handleSubmit = useCallback(async () => {
    if (!concept.trim()) {
      setError("Please describe your concept before generating.");
      return;
    }

    setError(null);
    resetWorkflowState();
    setLoading(true);

    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setStage("chat");
    setPendingPrompt(concept.trim());
    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    try {
      const response = await fetch("/api/author", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        throw new Error("Unable to start author workflow.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const bufferRef = { current: "" };

      while (true) {
        const { value, done } = await reader.read();

        if (done) {
          const residual = decoder.decode(value ?? undefined, {
            stream: false,
          });
          processBuffer(bufferRef, residual, { flush: true });
          break;
        }

        if (value) {
          const fragment = decoder.decode(value, { stream: true });
          processBuffer(bufferRef, fragment);
        }
      }

      setLoading(false);
    } catch (runtimeError) {
      if ((runtimeError as DOMException)?.name === "AbortError") {
        return;
      }
      const message =
        runtimeError instanceof Error
          ? runtimeError.message
          : "Unexpected error while running workflow.";
      setError(message);
      setLoading(false);
    } finally {
      controllerRef.current = null;
    }
  }, [concept, processBuffer, resetWorkflowState]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!pendingPrompt || !chatInstance) return;

    const sendConcept = async () => {
      try {
        await chatInstance.setThreadId(null);
      } catch {
        /* ignore */
      }
      try {
        await chatInstance.sendUserMessage({
          text: pendingPrompt,
          newThread: true,
        });
      } catch (runtimeError) {
        if (runtimeError instanceof Error) {
          setError(runtimeError.message);
        } else {
          setError("Failed to send concept to chat.");
        }
      } finally {
        setPendingPrompt(null);
      }
    };

    sendConcept();
  }, [pendingPrompt, chatInstance]);

  useEffect(() => {
    if (!completionPayload) return;

    const persist = async () => {
      try {
        const response = await fetch("/api/output", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            concept,
            outline: completionPayload.outline,
            chapters: completionPayload.chapters,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || "Failed to save book output.");
        }

        const data: { id?: string } = await response.json();
        if (data.id) {
          setSavedBookId(data.id);
        }
        setCompletionPayload(null);
      } catch (runtimeError) {
        setError(
          runtimeError instanceof Error
            ? runtimeError.message
            : "Failed to persist generated book.",
        );
      }
    };

    persist();
  }, [completionPayload, concept]);

  if (stage === "intro") {
    return (
      <div className="flex flex-col gap-12 px-6 pb-16 pt-12 sm:px-10 lg:px-16 xl:px-24">
        <Hero />
        <div className="space-y-4">
          <ConceptForm
            value={concept}
            onChange={setConcept}
            onSubmit={handleSubmit}
            isSubmitting={loading}
          />
          {error && (
            <div className="glass-panel border-rose-200/70 bg-rose-50/80 p-4 text-sm text-rose-600">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col gap-8 px-4 pb-10 pt-8 sm:px-8 lg:px-16">
      <ChatHeader
        concept={concept}
        outline={outline}
        chapters={chapters}
        loading={loading}
      />
      {error && (
        <div className="glass-panel border-rose-200/70 bg-rose-50/80 p-4 text-sm text-rose-600">
          {error}
        </div>
      )}
      {savedBookId && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/70 bg-white/70 px-6 py-4 shadow-sm">
          <p className="text-sm text-slate-600">
            Book saved to output directory. Generate a PDF with the print layout below.
          </p>
          <Link
            href={`/print/${savedBookId}`}
            className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
          >
            Open Print Layout
          </Link>
        </div>
      )}
      <div className="flex flex-1 flex-col">
        <AuthorChatKit
          busy={loading}
          messages={messages}
          onReady={(chat) => {
            setChatInstance(chat);
          }}
          className="flex-1"
        />
      </div>
    </div>
  );
}
