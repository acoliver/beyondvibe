/**
 * Represents a single todo item
 */
export interface Todo {
  /** Unique identifier (UUID) */
  id: string;
  /** Todo description/text */
  text: string;
  /** Optional due date in format yyyy.mm.dd or yyyy.mm.dd:hh:mm */
  dueDate: string | null;
  /** Whether the todo is completed */
  done: boolean;
  /** Numeric order for sorting (1-based) */
  order: number;
}

/**
 * Represents a todo list stored as a file
 */
export interface TodoList {
  /** Display name of the list */
  name: string;
  /** Filename (without .json extension) */
  filename: string;
  /** Creation timestamp in yyyy.mm.dd:hh:mm format */
  createdAt: string;
  /** Last update timestamp in yyyy.mm.dd:hh:mm format */
  updatedAt: string;
  /** Array of todo items */
  todos: Todo[];
}

/**
 * Metadata for a list (used in list selector, without full todos)
 */
export interface TodoListMeta {
  name: string;
  filename: string;
  createdAt: string;
  updatedAt: string;
  todoCount: number;
  completedCount: number;
}
