/**
 * Role of a message sender
 */
export type MessageRole = 'user' | 'assistant' | 'system';

/**
 * A chat message in the conversation
 */
export interface ChatMessage {
  /** Unique identifier */
  id: string;
  /** Who sent the message */
  role: MessageRole;
  /** Message content */
  content: string;
  /** Timestamp */
  timestamp: number;
  /** Optional: tool calls made by assistant */
  toolCalls?: ToolCall[];
  /** Optional: result of a tool call */
  toolCallId?: string;
}

/**
 * A tool/function call from the LLM
 */
export interface ToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

/**
 * Tool definition for OpenAI-compatible API
 */
export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, {
        type: string;
        description: string;
        enum?: string[];
      }>;
      required: string[];
    };
  };
}
