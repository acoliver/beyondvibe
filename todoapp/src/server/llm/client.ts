import type {
  ChatCompletionRequest,
  ChatCompletionResponse,
  ChatMessage,
  ToolCall,
} from '@/types';
import { loadProfile, loadApiKey } from '../config';
import { todoTools } from './tools';
import { generateSystemPrompt } from './systemPrompt';

const MAX_CONTEXT_TOKENS = 131000;
const APPROX_CHARS_PER_TOKEN = 4;
const MAX_CONTEXT_CHARS = MAX_CONTEXT_TOKENS * APPROX_CHARS_PER_TOKEN;

interface ChatContext {
  activeListName: string | null;
  activeListTodos: Array<{ id: string; text: string; dueDate: string | null; done: boolean; order: number }>;
  availableLists: string[];
}

/**
 * Send a chat completion request to the LLM
 */
export async function sendChatCompletion(
  messages: ChatMessage[],
  context: ChatContext
): Promise<ChatCompletionResponse> {
  const profile = await loadProfile();
  const apiKey = await loadApiKey();

  // Build system prompt with context
  const systemPrompt = generateSystemPrompt(
    context.activeListName
      ? {
          name: context.activeListName,
          filename: '',
          createdAt: '',
          updatedAt: '',
          todos: context.activeListTodos,
        }
      : null,
    context.availableLists
  );

  // Truncate messages if needed (FIFO)
  const truncatedMessages = truncateMessages(messages, systemPrompt);

  // Build request
  const request: ChatCompletionRequest = {
    model: profile.model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...truncatedMessages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'tool',
        content: m.content,
        tool_calls: m.toolCalls,
        tool_call_id: m.toolCallId,
      })),
    ],
    tools: todoTools,
    tool_choice: 'auto',
    max_tokens: profile.maxTokens,
    temperature: profile.temperature,
  };

  // Make request
  const response = await fetch(`${profile.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`LLM API error: ${response.status} - ${errorText}`);
  }

  return response.json();
}

/**
 * Truncate messages using FIFO to fit within context limit
 */
function truncateMessages(messages: ChatMessage[], systemPrompt: string): ChatMessage[] {
  const systemPromptChars = systemPrompt.length;
  const availableChars = MAX_CONTEXT_CHARS - systemPromptChars - 1000; // Buffer

  let totalChars = 0;
  const result: ChatMessage[] = [];

  // Keep messages from newest to oldest until we hit the limit
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const msgChars = (msg.content?.length || 0) + JSON.stringify(msg.toolCalls || []).length;

    if (totalChars + msgChars > availableChars) {
      break;
    }

    totalChars += msgChars;
    result.unshift(msg);
  }

  return result;
}
