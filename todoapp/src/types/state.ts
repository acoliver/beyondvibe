import type { Todo, TodoList, TodoListMeta, ChatMessage } from './index';

/**
 * Pending confirmation from LLM
 */
export interface PendingConfirmation {
  id: string;
  type: 'create_list' | 'load_list' | 'delete_list';
  message: string;
  details?: string;
  data: Record<string, unknown>;
}

/**
 * Application state
 */
export interface AppState {
  // List state
  availableLists: TodoListMeta[];
  activeList: TodoList | null;
  isLoadingLists: boolean;

  // Todo editing state
  editingTodoId: string | null;

  // Chat state
  messages: ChatMessage[];
  isLlmLoading: boolean;
  pendingConfirmation: PendingConfirmation | null;

  // Error state
  error: { title: string; message: string; details?: string } | null;
}

/**
 * Actions that can modify app state
 */
export type AppAction =
  // List actions
  | { type: 'SET_AVAILABLE_LISTS'; payload: TodoListMeta[] }
  | { type: 'SET_ACTIVE_LIST'; payload: TodoList | null }
  | { type: 'SET_LOADING_LISTS'; payload: boolean }

  // Todo actions
  | { type: 'ADD_TODO'; payload: { text: string; dueDate: string | null } }
  | { type: 'EDIT_TODO'; payload: { id: string; text: string; dueDate: string | null } }
  | { type: 'DELETE_TODO'; payload: string }
  | { type: 'TOGGLE_TODO_DONE'; payload: string }
  | { type: 'REORDER_TODOS'; payload: { fromIndex: number; toIndex: number } }
  | { type: 'SET_EDITING_TODO'; payload: string | null }

  // Chat actions
  | { type: 'ADD_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_LLM_LOADING'; payload: boolean }
  | { type: 'SET_PENDING_CONFIRMATION'; payload: PendingConfirmation | null }
  | { type: 'CLEAR_MESSAGES' }

  // Error actions
  | { type: 'SET_ERROR'; payload: { title: string; message: string; details?: string } | null }
  | { type: 'CLEAR_ERROR' };
