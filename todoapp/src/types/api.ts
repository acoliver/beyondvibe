import type { Todo, TodoList, TodoListMeta } from './todo';
import type { ChatCompletionResponse } from './llm';
import type { LLMProfile } from './llm';

/**
 * API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * API endpoints type definitions
 */
export interface ApiEndpoints {
  // List operations
  'GET /api/lists': ApiResponse<TodoListMeta[]>;
  'GET /api/lists/:filename': ApiResponse<TodoList>;
  'POST /api/lists': ApiResponse<TodoList>;
  'PUT /api/lists/:filename': ApiResponse<TodoList>;
  'DELETE /api/lists/:filename': ApiResponse<{ deleted: boolean }>;

  // LLM operations
  'POST /api/chat': ApiResponse<ChatCompletionResponse>;

  // Config operations
  'GET /api/config/profile': ApiResponse<LLMProfile>;
}
