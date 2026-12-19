import z from "zod";
import type { ChatBlock } from "../../../db/models/chat-message.model.js";
import type { ChatToolCall, ChatToolkit } from "../../../lib/chat/chat.types.js";
import { logger } from "../../../lib/logger.js";
import { type ClientChatBlock, resolveChatBlocks } from "./chat-blocks.shared.js";

export type ChatToolContext = {
  user: AuthUserType;
  chatId: string;
  timezone: string;
  blocks: ChatBlock[];
  signal: AbortSignal;
};

export type ChatToolResult = { content: string; block?: ChatBlock };

export type ChatToolEvent = { type: "tool"; name: string; status: string } | { type: "block"; block: ClientChatBlock };

const toParameters = (schema: z.ZodType) => {
  const { $schema: _schema, ...parameters } = z.toJSONSchema(schema, { io: "input" });
  return parameters;
};

export const defineChatTool = <TSchema extends z.ZodType>({
  schema,
  run,
  ...tool
}: {
  name: string;
  description: string;
  status: string;
  enabled?: boolean;
  schema: TSchema;
  run: (args: z.infer<TSchema>, context: ChatToolContext) => Promise<ChatToolResult>;
}) => ({
  ...tool,
  parameters: toParameters(schema),
  execute: async (args: unknown, context: ChatToolContext): Promise<ChatToolResult> => {
    const parsed = schema.safeParse(args);
    if (!parsed.success) return { content: `Invalid arguments: ${z.prettifyError(parsed.error)}` };
    return run(parsed.data, context);
  },
});

export type ChatTool = ReturnType<typeof defineChatTool>;

const parseArguments = (call: ChatToolCall) => {
  try {
    return call.arguments ? JSON.parse(call.arguments) : {};
  } catch {
    return null;
  }
};

export const createChatToolkit = (
  tools: ChatTool[],
  context: Omit<ChatToolContext, "blocks" | "signal">,
  emit: (event: ChatToolEvent) => void,
) => {
  const enabled = tools.filter((tool) => tool.enabled ?? true);
  const blocks: ChatBlock[] = [];

  const toolkit: ChatToolkit = {
    definitions: enabled.map(({ name, description, parameters }) => ({ name, description, parameters })),
    run: async (call, signal) => {
      const tool = enabled.find(({ name }) => name === call.name);
      if (!tool) return `There is no tool named ${call.name}.`;
      emit({ type: "tool", name: tool.name, status: tool.status });
      try {
        const { content, block } = await tool.execute(parseArguments(call), { ...context, blocks, signal });
        if (block) {
          blocks.push(block);
          const resolveBlock = await resolveChatBlocks(context.user._id, [block]);
          emit({ type: "block", block: resolveBlock(block) });
        }
        return content;
      } catch (error) {
        if (signal.aborted) throw error;
        logger.error({ err: error, tool: tool.name }, "Chat tool failed");
        return `The ${tool.name} tool failed: ${error instanceof Error ? error.message : "unknown error"}. Tell the user it didn't work.`;
      }
    },
  };

  return { toolkit, blocks };
};
