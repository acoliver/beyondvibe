import type { ToolDefinition } from '@/types';

/**
 * All tool definitions for the LLM
 */
export const todoTools: ToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'addTodo',
      description: 'Add a new todo item to the active list. Use this when the user mentions a task they need to do.',
      parameters: {
        type: 'object',
        properties: {
          text: {
            type: 'string',
            description: 'The todo item text/description',
          },
          dueDate: {
            type: 'string',
            description: 'Optional due date in format yyyy.mm.dd or yyyy.mm.dd:hh:mm',
          },
        },
        required: ['text'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'editTodo',
      description: 'Edit an existing todo item text or due date.',
      parameters: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'The ID of the todo to edit',
          },
          text: {
            type: 'string',
            description: 'The new text for the todo',
          },
          dueDate: {
            type: 'string',
            description: 'The new due date (yyyy.mm.dd or yyyy.mm.dd:hh:mm), or null to remove',
          },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteTodo',
      description: 'Delete a todo item from the active list.',
      parameters: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'The ID of the todo to delete',
          },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'markTodoDone',
      description: 'Mark a todo item as completed.',
      parameters: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'The ID of the todo to mark as done',
          },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'markTodoUndone',
      description: 'Mark a completed todo item as not done (incomplete).',
      parameters: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'The ID of the todo to mark as undone',
          },
        },
        required: ['id'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'reorderTodos',
      description: 'Change the order of todos. Always explain why you are reordering.',
      parameters: {
        type: 'object',
        properties: {
          todoIds: {
            type: 'string',
            description: 'JSON array of todo IDs in the new desired order',
          },
        },
        required: ['todoIds'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'listLists',
      description: 'Get all available todo lists.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'createList',
      description: 'Request to create a new todo list. REQUIRES USER CONFIRMATION before executing.',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'The name for the new list',
          },
        },
        required: ['name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'loadList',
      description: 'Request to switch to a different todo list. REQUIRES USER CONFIRMATION before executing.',
      parameters: {
        type: 'object',
        properties: {
          filename: {
            type: 'string',
            description: 'The filename of the list to load',
          },
        },
        required: ['filename'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deleteList',
      description: 'Request to delete a todo list. REQUIRES USER CONFIRMATION before executing.',
      parameters: {
        type: 'object',
        properties: {
          filename: {
            type: 'string',
            description: 'The filename of the list to delete',
          },
        },
        required: ['filename'],
      },
    },
  },
];
