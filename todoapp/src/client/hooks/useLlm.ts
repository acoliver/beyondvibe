import { useCallback } from 'react';
import type { ChatMessage, Todo, ToolCall } from '@/types';
import { useApp } from '../state';
import { generateId } from '@/utils';

interface ToolResult {
  toolCall: ToolCall;
  result: {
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
  };
}

interface ChatResponse {
  message: ChatMessage;
  toolResults: ToolResult[];
}

export function useLlm() {
  const {
    state,
    dispatch,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodoDone,
  } = useApp();

  const sendMessage = useCallback(
    async (content: string) => {
      // Add user message
      const userMessage: ChatMessage = {
        id: generateId(),
        role: 'user',
        content,
        timestamp: Date.now(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      dispatch({ type: 'SET_LLM_LOADING', payload: true });

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: [...state.messages, userMessage],
            context: {
              activeListName: state.activeList?.name || null,
              activeListTodos: state.activeList?.todos || [],
              availableLists: state.availableLists.map((l) => ({
                filename: l.filename,
                name: l.name,
              })),
            },
          }),
        });

        const result = await response.json();

        if (!result.success) {
          throw new Error(result.error || 'Chat request failed');
        }

        const chatResponse: ChatResponse = result.data;

        // Add assistant message
        dispatch({ type: 'ADD_MESSAGE', payload: chatResponse.message });

        // Process tool results
        for (const { result: toolResult } of chatResponse.toolResults) {
          if (toolResult.requiresConfirmation) {
            // Set pending confirmation
            dispatch({
              type: 'SET_PENDING_CONFIRMATION',
              payload: {
                id: generateId(),
                type: toolResult.requiresConfirmation.type,
                message: toolResult.requiresConfirmation.message,
                details: toolResult.requiresConfirmation.details,
                data: toolResult.requiresConfirmation.data,
              },
            });
          } else if (toolResult.action) {
            // Apply action to state
            applyToolAction(toolResult.action);
          }

          // Add action message to chat if successful
          if (toolResult.success && !toolResult.requiresConfirmation) {
            dispatch({
              type: 'ADD_MESSAGE',
              payload: {
                id: generateId(),
                role: 'system',
                content: toolResult.message,
                timestamp: Date.now(),
              },
            });
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        dispatch({
          type: 'SET_ERROR',
          payload: {
            title: 'Connection Error',
            message: 'Failed to get a response from the assistant.',
            details: message,
          },
        });
      } finally {
        dispatch({ type: 'SET_LLM_LOADING', payload: false });
      }
    },
    [state.messages, state.activeList, state.availableLists, dispatch]
  );

  const applyToolAction = useCallback(
    (action: { type: string; payload: unknown }) => {
      switch (action.type) {
        case 'add':
          const newTodo = action.payload as Todo;
          dispatch({
            type: 'ADD_TODO',
            payload: { text: newTodo.text, dueDate: newTodo.dueDate },
          });
          break;

        case 'edit':
          const editPayload = action.payload as {
            id: string;
            text: string;
            dueDate: string | null;
          };
          editTodo(editPayload.id, editPayload.text, editPayload.dueDate);
          break;

        case 'delete':
          deleteTodo(action.payload as string);
          break;

        case 'toggle':
          toggleTodoDone(action.payload as string);
          break;

        case 'reorder':
          const todoIds = action.payload as string[];
          // Reorder by assigning new order values based on position
          if (state.activeList) {
            const reordered = todoIds.map((id, index) => {
              const todo = state.activeList!.todos.find((t) => t.id === id);
              return todo ? { ...todo, order: index + 1 } : null;
            }).filter(Boolean);

            // This would need a SET_TODOS action or similar
            // For now, we'll handle reorder differently in the reducer
          }
          break;
      }
    },
    [dispatch, editTodo, deleteTodo, toggleTodoDone, state.activeList]
  );

  const confirmAction = useCallback(() => {
    const confirmation = state.pendingConfirmation;
    if (!confirmation) return;

    // The actual file operation will be handled in Phase 5
    // For now, just acknowledge the confirmation
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        id: generateId(),
        role: 'system',
        content: `Confirmed: ${confirmation.message}`,
        timestamp: Date.now(),
      },
    });
    dispatch({ type: 'SET_PENDING_CONFIRMATION', payload: null });
  }, [state.pendingConfirmation, dispatch]);

  const cancelConfirmation = useCallback(() => {
    dispatch({
      type: 'ADD_MESSAGE',
      payload: {
        id: generateId(),
        role: 'system',
        content: 'Action cancelled.',
        timestamp: Date.now(),
      },
    });
    dispatch({ type: 'SET_PENDING_CONFIRMATION', payload: null });
  }, [dispatch]);

  return {
    sendMessage,
    confirmAction,
    cancelConfirmation,
    isLoading: state.isLlmLoading,
    pendingConfirmation: state.pendingConfirmation,
    error: state.error,
  };
}
