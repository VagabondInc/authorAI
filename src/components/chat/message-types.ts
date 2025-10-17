import type {
  ChapterDraft,
  OutlineChapter,
  OutlineResult,
} from "@/lib/agents/book-author";

export type OutlineMessage = {
  id: string;
  kind: "outline";
  outline: OutlineResult;
  timestamp: string;
};

export type ChapterMessage = {
  id: string;
  kind: "chapter";
  chapterIndex: number;
  totalChapters: number;
  chapterOutline: OutlineChapter;
  draft: ChapterDraft;
  timestamp: string;
};

export type AuthorMessage = OutlineMessage | ChapterMessage;

