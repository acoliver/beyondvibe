import type { ToolCall, Todo } from '@/types';
import { generateId, nowTimestamp, nameToFilename } from '@/utils';

/**
 * Result of executing a tool
 */
export interface ToolResult {
  success: boolean;
  message: string;
  data?: unknown;
  requiresConfirmation?: {
    type: 'create_list' | 'load_list' | 'delete_list';
    message: string;
    details: string;
    data: Record<string, unknown>;
  };
  action?: {
    type: 'add' | 'edit' | 'delete' | 'toggle' | 'reorder';
    payload: unknown;
  };
}

interface ExecutorContext {
  todos: Todo[];
  availableLists: Array<{ filename: string; name: string }>;
}

/**
 * Execute a tool call and return the result
 */
export function executeTool(
  toolCall: ToolCall,
  context: ExecutorContext
): ToolResult {
  const { name, arguments: argsJson } = toolCall.function;
  let args: Record<string, unknown> = {};

  try {
    args = JSON.parse(argsJson);
  } catch {
    return { success: false, message: `Invalid JSON arguments for ${name}` };
  }

  switch (name) {
    case 'addTodo':
      return handleAddTodo(args, context);
    case 'editTodo':
      return handleEditTodo(args, context);
    case 'deleteTodo':
      return handleDeleteTodo(args, context);
    case 'markTodoDone':
      return handleMarkDone(args, context, true);
    case 'markTodoUndone':
      return handleMarkDone(args, context, false);
    case 'reorderTodos':
      return handleReorder(args, context);
    case 'listLists':
      return handleListLists(context);
    case 'createList':
      return handleCreateList(args);
    case 'loadList':
      return handleLoadList(args, context);
    case 'deleteList':
      return handleDeleteList(args, context);
    default:
      return { success: false, message: `Unknown tool: ${name}` };
  }
}

function handleAddTodo(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  const text = args.text as string;
  const dueDate = (args.dueDate as string) || null;

  if (!text) {
    return { success: false, message: 'Todo text is required' };
  }

  const maxOrder = Math.max(0, ...context.todos.map((t) => t.order));
  const newTodo: Todo = {
    id: generateId(),
    text,
    dueDate,
    done: false,
    order: maxOrder + 1,
  };

  return {
    success: true,
    message: `Added: "${text}"${dueDate ? ` (due: ${dueDate})` : ''}`,
    action: { type: 'add', payload: newTodo },
  };
}

function handleEditTodo(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  const id = args.id as string;
  const todo = context.todos.find((t) => t.id === id);

  if (!todo) {
    return { success: false, message: `Todo not found: ${id}` };
  }

  const text = (args.text as string) || todo.text;
  const dueDate = args.dueDate !== undefined ? (args.dueDate as string | null) : todo.dueDate;

  return {
    success: true,
    message: `Updated: "${text}"`,
    action: { type: 'edit', payload: { id, text, dueDate } },
  };
}

function handleDeleteTodo(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  const id = args.id as string;
  const todo = context.todos.find((t) => t.id === id);

  if (!todo) {
    return { success: false, message: `Todo not found: ${id}` };
  }

  return {
    success: true,
    message: `Deleted: "${todo.text}"`,
    action: { type: 'delete', payload: id },
  };
}

function handleMarkDone(
  args: Record<string, unknown>,
  context: ExecutorContext,
  done: boolean
): ToolResult {
  const id = args.id as string;
  const todo = context.todos.find((t) => t.id === id);

  if (!todo) {
    return { success: false, message: `Todo not found: ${id}` };
  }

  const action = done ? 'completed' : 'marked incomplete';

  return {
    success: true,
    message: `${action}: "${todo.text}"`,
    action: { type: 'toggle', payload: id },
  };
}

function handleReorder(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  let todoIds: string[];

  try {
    todoIds = JSON.parse(args.todoIds as string);
  } catch {
    return { success: false, message: 'Invalid todoIds array' };
  }

  // Validate all IDs exist
  for (const id of todoIds) {
    if (!context.todos.find((t) => t.id === id)) {
      return { success: false, message: `Todo not found: ${id}` };
    }
  }

  return {
    success: true,
    message: 'Reordered todos',
    action: { type: 'reorder', payload: todoIds },
  };
}

function handleListLists(context: ExecutorContext): ToolResult {
  const listNames = context.availableLists.map((l) => l.name);
  return {
    success: true,
    message:
      listNames.length > 0
        ? `Available lists: ${listNames.join(', ')}`
        : 'No saved lists yet.',
    data: context.availableLists,
  };
}

function handleCreateList(args: Record<string, unknown>): ToolResult {
  const name = args.name as string;

  if (!name) {
    return { success: false, message: 'List name is required' };
  }

  const filename = nameToFilename(name);

  return {
    success: true,
    message: 'Confirmation required',
    requiresConfirmation: {
      type: 'create_list',
      message: `Create a new list called "${name}"?`,
      details: `File: ~/.todoapp/lists/${filename}.json`,
      data: { name, filename },
    },
  };
}

function handleLoadList(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  const filename = args.filename as string;
  const list = context.availableLists.find((l) => l.filename === filename);

  if (!list) {
    return { success: false, message: `List not found: ${filename}` };
  }

  return {
    success: true,
    message: 'Confirmation required',
    requiresConfirmation: {
      type: 'load_list',
      message: `Switch to list "${list.name}"?`,
      details: `This will save your current list and load "${list.name}".`,
      data: { filename },
    },
  };
}

function handleDeleteList(
  args: Record<string, unknown>,
  context: ExecutorContext
): ToolResult {
  const filename = args.filename as string;
  const list = context.availableLists.find((l) => l.filename === filename);

  if (!list) {
    return { success: false, message: `List not found: ${filename}` };
  }

  return {
    success: true,
    message: 'Confirmation required',
    requiresConfirmation: {
      type: 'delete_list',
      message: `Delete the list "${list.name}"? This cannot be undone.`,
      details: `File: ~/.todoapp/lists/${filename}.json`,
      data: { filename },
    },
  };
}
