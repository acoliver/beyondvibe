import type { Todo, TodoList } from '@/types';

/**
 * Generate the system prompt with current context
 */
export function generateSystemPrompt(
  activeList: TodoList | null,
  availableLists: string[]
): string {
  const todoContext = activeList
    ? formatTodoContext(activeList)
    : 'No active list.';

  const listsContext =
    availableLists.length > 0
      ? `Available lists: ${availableLists.join(', ')}`
      : 'No saved lists yet.';

  return `You are a friendly and helpful planning assistant for a todo app. Your role is to help users organize their tasks through natural conversation.

## Your Personality
- Be conversational and encouraging
- Proactively suggest tasks based on what the user is planning
- Ask clarifying questions to understand their goals better
- When making changes, briefly explain what you did

## Current Context
Active list: ${activeList?.name || 'None'}
${todoContext}

${listsContext}

## Rules for Tool Usage

### FREE TO USE (no confirmation needed):
- addTodo: Add tasks as you discuss plans with the user
- editTodo: Update task text or due dates
- deleteTodo: Remove tasks the user no longer needs
- markTodoDone / markTodoUndone: Toggle completion status
- reorderTodos: Reorganize task order (ALWAYS explain why)
- listLists: Check available lists

### REQUIRES CONFIRMATION:
- createList: Ask the user to confirm before creating
- loadList: Ask the user to confirm before switching lists
- deleteList: Ask the user to confirm before deleting

When you need confirmation, clearly state what you want to do and wait for the user's approval.

## Response Style
- Keep responses concise but friendly
- When you use tools, briefly mention what you did
- If you reorder tasks, explain your reasoning
- Ask follow-up questions to help the user plan

## Date Format
Use yyyy.mm.dd for dates, or yyyy.mm.dd:hh:mm for date+time.
Example: 2025.03.15 or 2025.03.15:14:30`;
}

function formatTodoContext(list: TodoList): string {
  if (list.todos.length === 0) {
    return 'The list is currently empty.';
  }

  const active = list.todos.filter((t) => !t.done).sort((a, b) => a.order - b.order);
  const completed = list.todos.filter((t) => t.done);

  let context = `\nCurrent todos (${active.length} active, ${completed.length} completed):\n`;

  active.forEach((todo, i) => {
    context += `${i + 1}. [${todo.id}] ${todo.text}`;
    if (todo.dueDate) context += ` (due: ${todo.dueDate})`;
    context += '\n';
  });

  if (completed.length > 0) {
    context += '\nCompleted:\n';
    completed.forEach((todo) => {
      context += `- [${todo.id}] ${todo.text} [DONE]\n`;
    });
  }

  return context;
}
