import {
  Agent,
  AgentInputItem,
  Runner,
  hostedMcpTool,
  tool,
  webSearchTool,
} from "@openai/agents";
import { z } from "zod";

const setTotalChapters = tool({
  name: "setTotalChapters",
  description: "Sets the total number of chapters based on the book outline",
  parameters: z.object({
    total_chapters: z.number().int(),
  }),
  execute: async (input) => {
    return { total_chapters: input.total_chapters };
  },
});

const incrementChapter = tool({
  name: "incrementChapter",
  description: "Increase current_chapter by 1",
  parameters: z.object({
    current_chapter: z.number().int(),
  }),
  execute: async (input) => {
    return { new_chapter: input.current_chapter + 1 };
  },
});

const incrementChapterState = tool({
  name: "incrementChapterState",
  description: "Increment the current chapter number in the state by 1",
  parameters: z.object({
    current_chapter: z.number().int(),
  }),
  execute: async (input) => {
    return { new_chapter: input.current_chapter + 1 };
  },
});

const webSearchPreview = webSearchTool({
  searchContextSize: "medium",
  userLocation: { type: "approximate" },
});

const webSearchPreview1 = webSearchTool({
  userLocation: {
    type: "approximate",
    country: "US",
    region: "CA",
    city: "Los Angeles",
  },
  searchContextSize: "high",
  filters: {
    allowed_domains: [
      "filmskills.com",
      "studiobinder.com",
      "filmmakersacademy.com",
      "fulltimefilmmaker.com",
      "nofilmschool.com",
      "nyfa.edu",
      "cinecom.net",
      "mzed.com",
      "udemy.com",
      "skillshare.com",
      "learnprompting.org",
      "promptingguide.ai",
      "deeplearning.ai",
      "v7labs.com",
      "masterclass.com",
      "medium.com",
      "github.com",
      "creativecow.com",
    ],
  },
});

const mcp = hostedMcpTool({
  serverLabel: "deepwiki",
  serverUrl: "https://mcp.deepwiki.com/mcp",
  allowedTools: ["read_wiki_structure", "read_wiki_contents", "ask_question"],
  requireApproval: "always",
});

const OutlinerSchema = z.object({
  book: z.object({
    title: z.string(),
    subtitle: z.string(),
  }),
  chapters: z.array(
    z.object({
      id: z.string(),
      number: z.string(),
      title: z.string(),
      summary: z.string(),
      goal: z.string(),
    }),
  ),
});

const WriterSchema = z.object({
  meta: z.object({
    designSpec: z.string(),
    complexityBudget: z.string(),
  }),
  accentColor: z.string(),
  title: z.string(),
  subheader: z.string(),
  summary: z.string(),
  contentPreview: z.string(),
  projects: z.object({
    label: z.string(),
    items: z.array(z.string()),
  }),
  tips: z.object({
    label: z.string(),
    items: z.array(z.string()),
  }),
  examples: z.object({
    label: z.string(),
    items: z.array(z.string()),
  }),
  sections: z.array(
    z.object({
      id: z.string(),
      header: z.string(),
      subhead: z.string(),
    }),
  ),
});

const AgentSchema = z.object({
  title: z.string(),
  chapter_number: z.number(),
  introduction: z.string(),
  sections: z.array(z.string()),
  projects: z.array(z.string()),
  pro_tips: z.array(z.string()),
  examples: z.array(z.string()),
  images: z.array(z.string()),
  conclusion: z.string(),
  goals: z.array(z.string()),
});

export type OutlineResult = z.infer<typeof OutlinerSchema>;
export type OutlineChapter = OutlineResult["chapters"][number];
export type ChapterDraft = z.infer<typeof WriterSchema>;
export type ChapterAgent = z.infer<typeof AgentSchema>;

type WorkflowInput = { input_as_text: string };

const WorkflowTraceMetadata = {
  __trace_source__: "agent-builder",
  workflow_id: "wf_fixed_loop_v1",
} as const;

const outliner = new Agent({
  name: "Outliner",
  instructions: `You are a helpful writing assistant. Generate a structured book outline based on user input. Output valid JSON matching the schema.`,
  model: "gpt-5",
  tools: [setTotalChapters, webSearchPreview],
  outputType: OutlinerSchema,
});

const writer = new Agent({
  name: "Writer",
  instructions: `Write a full, engaging chapter based on outline. Include projects, tips, and examples. When finished, call incrementChapter.`,
  model: "gpt-5",
  tools: [incrementChapter],
  outputType: WriterSchema,
});

const agent = new Agent({
  name: "Agent",
  instructions: `Expand the given chapter outline into detailed structured text. After completing, call incrementChapterState.`,
  model: "gpt-5-nano",
  tools: [incrementChapterState, webSearchPreview1, mcp],
  outputType: AgentSchema,
});

type MaybePromise<T> = T | Promise<T>;

type ChapterCallbackPayload = {
  chapterIndex: number;
  totalChapters: number;
  chapterOutline: OutlineChapter;
  agentOutput: ChapterAgent;
  writerOutput: ChapterDraft;
};

type WorkflowExecutionCallbacks = {
  onOutline?: (outline: OutlineResult) => MaybePromise<void>;
  onChapter?: (payload: ChapterCallbackPayload) => MaybePromise<void>;
};

type ExecutedChapter = {
  chapterNumber: number;
  agentOutput: ChapterAgent;
  writerOutput: ChapterDraft;
};

async function executeWorkflow(
  concept: string,
  callbacks: WorkflowExecutionCallbacks = {},
) {
  const state = {
    current_chapter: 0,
    total_chapters: 0,
    concept,
  };

  const conversationHistory: AgentInputItem[] = [
    { role: "user", content: [{ type: "input_text", text: concept }] },
  ];

  const runner = new Runner({
    traceMetadata: WorkflowTraceMetadata,
  });

  const outlinerResultTemp = await runner.run(outliner, [...conversationHistory]);
  if (!outlinerResultTemp.finalOutput) {
    throw new Error("Outliner agent failed.");
  }

  const outlinerResult = OutlinerSchema.parse(outlinerResultTemp.finalOutput);

  if (outlinerResultTemp.newItems?.length) {
    conversationHistory.push(
      ...outlinerResultTemp.newItems.map((item) => item.rawItem),
    );
  }

  state.total_chapters = outlinerResult.chapters.length;
  state.current_chapter = state.total_chapters > 0 ? 1 : 0;

  console.log(`📘 Outline generated with ${state.total_chapters} chapters.`);

  await callbacks.onOutline?.(outlinerResult);

  const executedChapters: ExecutedChapter[] = [];

  while (
    state.current_chapter > 0 &&
    state.current_chapter <= state.total_chapters
  ) {
    console.log(`✍️  Processing Chapter ${state.current_chapter}...`);

    const chapterIndex = state.current_chapter - 1;

    const agentResultTemp = await runner.run(agent, [...conversationHistory]);
    if (!agentResultTemp.finalOutput) {
      throw new Error("Agent failed.");
    }

    const agentResult = AgentSchema.parse(agentResultTemp.finalOutput);

    if (agentResultTemp.newItems?.length) {
      conversationHistory.push(
        ...agentResultTemp.newItems.map((item) => item.rawItem),
      );
    }

    const writerResultTemp = await runner.run(writer, [...conversationHistory]);
    if (!writerResultTemp.finalOutput) {
      throw new Error("Writer failed.");
    }

    const writerResult = WriterSchema.parse(writerResultTemp.finalOutput);

    if (writerResultTemp.newItems?.length) {
      conversationHistory.push(
        ...writerResultTemp.newItems.map((item) => item.rawItem),
      );
    }

    executedChapters.push({
      chapterNumber: state.current_chapter,
      agentOutput: agentResult,
      writerOutput: writerResult,
    });

    await callbacks.onChapter?.({
      chapterIndex,
      totalChapters: state.total_chapters,
      chapterOutline: outlinerResult.chapters[chapterIndex],
      agentOutput: agentResult,
      writerOutput: writerResult,
    });

    state.current_chapter += 1;
  }

  return {
    outline: outlinerResult,
    chapters: executedChapters,
  };
}

type WorkflowResult = {
  book_outline: OutlineResult;
  chapters: ExecutedChapter[];
};

export const runWorkflow = async (
  workflow: WorkflowInput,
): Promise<WorkflowResult> => {
  const { outline, chapters } = await executeWorkflow(workflow.input_as_text);

  return {
    book_outline: outline,
    chapters,
  };
};

export type AuthorWorkflowEvent =
  | {
      type: "outline";
      outline: OutlineResult;
    }
  | {
      type: "chapter";
      chapterIndex: number;
      totalChapters: number;
      chapterOutline: OutlineChapter;
      agentOutput: ChapterAgent;
      draft: ChapterDraft;
    }
  | {
      type: "complete";
      outline: OutlineResult;
      chapters: ChapterDraft[];
    };

export async function* authorWorkflow(
  concept: string,
): AsyncGenerator<AuthorWorkflowEvent> {
  const state = {
    current_chapter: 0,
    total_chapters: 0,
  };

  const conversationHistory: AgentInputItem[] = [
    { role: "user", content: [{ type: "input_text", text: concept }] },
  ];

  const runner = new Runner({
    traceMetadata: WorkflowTraceMetadata,
  });

  const outlinerResultTemp = await runner.run(outliner, [...conversationHistory]);
  if (!outlinerResultTemp.finalOutput) {
    throw new Error("Outliner agent failed.");
  }

  const outline = OutlinerSchema.parse(outlinerResultTemp.finalOutput);

  if (outlinerResultTemp.newItems?.length) {
    conversationHistory.push(
      ...outlinerResultTemp.newItems.map((item) => item.rawItem),
    );
  }

  state.total_chapters = outline.chapters.length;
  state.current_chapter = state.total_chapters > 0 ? 1 : 0;

  console.log(`📘 Outline generated with ${state.total_chapters} chapters.`);

  yield {
    type: "outline",
    outline,
  };

  const drafts: Array<ChapterDraft | null> = new Array(state.total_chapters).fill(
    null,
  );

  while (
    state.current_chapter > 0 &&
    state.current_chapter <= state.total_chapters
  ) {
    const chapterIndex = state.current_chapter - 1;

    console.log(`✍️  Processing Chapter ${state.current_chapter}...`);

    const agentResultTemp = await runner.run(agent, [...conversationHistory]);
    if (!agentResultTemp.finalOutput) {
      throw new Error("Agent failed.");
    }

    const agentOutput = AgentSchema.parse(agentResultTemp.finalOutput);

    if (agentResultTemp.newItems?.length) {
      conversationHistory.push(
        ...agentResultTemp.newItems.map((item) => item.rawItem),
      );
    }

    const writerResultTemp = await runner.run(writer, [...conversationHistory]);
    if (!writerResultTemp.finalOutput) {
      throw new Error("Writer failed.");
    }

    const draft = WriterSchema.parse(writerResultTemp.finalOutput);

    if (writerResultTemp.newItems?.length) {
      conversationHistory.push(
        ...writerResultTemp.newItems.map((item) => item.rawItem),
      );
    }

    drafts[chapterIndex] = draft;

    yield {
      type: "chapter",
      chapterIndex,
      totalChapters: state.total_chapters,
      chapterOutline: outline.chapters[chapterIndex],
      agentOutput,
      draft,
    };

    state.current_chapter += 1;
  }

  const completedDrafts = drafts.map((draft, index) => {
    if (!draft) {
      throw new Error(`Draft missing for chapter index ${index}`);
    }
    return draft;
  }) as ChapterDraft[];

  yield {
    type: "complete",
    outline,
    chapters: completedDrafts,
  };
}

export async function runAuthorWorkflowToCompletion(concept: string) {
  const { outline, chapters } = await executeWorkflow(concept);

  return {
    outline,
    chapters: chapters.map((chapter) => chapter.writerOutput),
  };
}
