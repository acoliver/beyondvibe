import type { ChatMessage, Todo, TodoList, ToolCall } from '@/types';
import { sendChatCompletion } from './llm/client';
import { executeTool, ToolResult } from './llm/executor';
import { generateId } from '@/utils';
import {
  listAllLists,
  loadList,
  saveList,
  createList,
  deleteList,
} from './storage';

/**
 * API request handler
 */
export async function handleApiRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const method = req.method;

  // Health check endpoint
  if (url.pathname === '/api/health') {
    return Response.json({ status: 'ok', timestamp: Date.now() });
  }

  // Chat endpoint
  if (url.pathname === '/api/chat' && method === 'POST') {
    return handleChatRequest(req);
  }

  // List endpoints
  if (url.pathname === '/api/lists' && method === 'GET') {
    return handleGetLists();
  }

  if (url.pathname === '/api/lists' && method === 'POST') {
    return handleCreateList(req);
  }

  // Individual list endpoints
  const listMatch = url.pathname.match(/^\/api\/lists\/([^/]+)$/);
  if (listMatch) {
    const filename = listMatch[1];

    if (method === 'GET') {
      return handleGetList(filename);
    }

    if (method === 'PUT') {
      return handleUpdateList(filename, req);
    }

    if (method === 'DELETE') {
      return handleDeleteList(filename);
    }
  }

  // 404 for unmatched routes
  return Response.json(
    { success: false, error: 'Not found' },
    { status: 404 }
  );
}

interface ChatRequestBody {
  messages: ChatMessage[];
  context: {
    activeListName: string | null;
    activeListTodos: Todo[];
    availableLists: Array<{ filename: string; name: string }>;
  };
}

async function handleChatRequest(req: Request): Promise<Response> {
  try {
    const body: ChatRequestBody = await req.json();
    const { messages, context } = body;

    // Send to LLM
    const response = await sendChatCompletion(messages, {
      activeListName: context.activeListName,
      activeListTodos: context.activeListTodos,
      availableLists: context.availableLists.map((l) => l.name),
    });
    const choice = response.choices[0];

    if (!choice) {
      throw new Error('No response from LLM');
    }

    const assistantMessage = choice.message;

    // Process tool calls if any
    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      const toolResults: Array<{
        toolCall: ToolCall;
        result: ToolResult;
      }> = [];

      for (const toolCall of assistantMessage.tool_calls) {
        const result = executeTool(toolCall, {
          todos: context.activeListTodos,
          availableLists: context.availableLists,
        });
        toolResults.push({ toolCall, result });
      }

      return Response.json({
        success: true,
        data: {
          message: {
            id: generateId(),
            role: 'assistant',
            content: assistantMessage.content,
            toolCalls: assistantMessage.tool_calls,
            timestamp: Date.now(),
          },
          toolResults,
        },
      });
    }

    // Regular message response
    return Response.json({
      success: true,
      data: {
        message: {
          id: generateId(),
          role: 'assistant',
          content: assistantMessage.content,
          timestamp: Date.now(),
        },
        toolResults: [],
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// ============== List Handlers ==============

async function handleGetLists(): Promise<Response> {
  try {
    const lists = await listAllLists();
    return Response.json({ success: true, data: lists });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function handleGetList(filename: string): Promise<Response> {
  try {
    const list = await loadList(filename);
    if (!list) {
      return Response.json(
        { success: false, error: 'List not found' },
        { status: 404 }
      );
    }
    return Response.json({ success: true, data: list });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function handleCreateList(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const { name } = body;

    if (!name || typeof name !== 'string') {
      return Response.json(
        { success: false, error: 'Name is required' },
        { status: 400 }
      );
    }

    const list = await createList(name);
    return Response.json({ success: true, data: list });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function handleUpdateList(
  filename: string,
  req: Request
): Promise<Response> {
  try {
    const body: TodoList = await req.json();

    // Ensure filename matches
    if (body.filename !== filename) {
      return Response.json(
        { success: false, error: 'Filename mismatch' },
        { status: 400 }
      );
    }

    await saveList(body);
    return Response.json({ success: true, data: body });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

async function handleDeleteList(filename: string): Promise<Response> {
  try {
    const deleted = await deleteList(filename);
    if (!deleted) {
      return Response.json(
        { success: false, error: 'List not found or could not be deleted' },
        { status: 404 }
      );
    }
    return Response.json({ success: true, data: { deleted: true } });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}