import { FC, useEffect, useRef } from 'react';
import { AppProvider, useApp } from './state';
import { AppLayout, Header } from './components/layout';
import { ChatPanel } from './components/chat';
import { TodoPanel } from './components/todo';
import {
  ErrorBoundary,
  ToastContainer,
  ConnectionStatus,
  LiveRegion,
} from './components/shared';
import { useLlm } from './hooks/useLlm';
import { useListManager } from './hooks/useListManager';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useToast } from './hooks/useToast';
import { generateId } from '@/utils';
import type { ChatMessage } from '@/types';

const INITIAL_MESSAGE: ChatMessage = {
  id: generateId(),
  role: 'assistant',
  content: 'Where would you like to go today?',
  timestamp: Date.now(),
};

const AppContent: FC = () => {
  const {
    state,
    dispatch,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodoDone,
    reorderTodos,
    setEditingTodo,
    addSystemMessage,
    clearMessages,
    clearError,
  } = useApp();

  const {
    sendMessage,
    cancelConfirmation,
    isLoading: llmLoading,
  } = useLlm();

  const {
    availableLists,
    activeList,
    isLoading: listsLoading,
    switchToList,
    createList,
    deleteList,
    confirmAction,
  } = useListManager();

  const { toasts, dismissToast, success, error: toastError } = useToast();

  const chatInputRef = useRef<HTMLTextAreaElement>(null);
  const addTodoRef = useRef<HTMLButtonElement>(null);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewTodo: () => addTodoRef.current?.click(),
    onNewList: () => handleNewList(),
    onFocusChat: () => chatInputRef.current?.focus(),
    onEscape: () => {
      setEditingTodo(null);
      cancelConfirmation();
    },
  });

  // Initialize with welcome message
  useEffect(() => {
    if (state.messages.length === 0) {
      dispatch({ type: 'ADD_MESSAGE', payload: INITIAL_MESSAGE });
    }
  }, []);

  // Show toast on errors
  useEffect(() => {
    if (state.error) {
      toastError(state.error.message);
    }
  }, [state.error, toastError]);

  const handleSendMessage = async (content: string) => {
    await sendMessage(content);
  };

  const handleClearContext = () => {
    clearMessages();
    dispatch({ type: 'ADD_MESSAGE', payload: INITIAL_MESSAGE });
    success('Chat context cleared');
  };

  const handleNewList = () => {
    const name = prompt('Enter a name for the new list:');
    if (name) {
      createList(name);
    }
  };

  const handleDeleteList = () => {
    if (!activeList) return;
    if (confirm(`Delete "${activeList.name}"? This cannot be undone.`)) {
      deleteList(activeList.filename);
    }
  };

  // Todo handlers with chat notifications
  const handleTodoToggle = (id: string) => {
    const todo = state.activeList?.todos.find((t) => t.id === id);
    if (todo) {
      toggleTodoDone(id);
      const action = todo.done ? 'marked as incomplete' : 'marked as complete';
      addSystemMessage(`You ${action}: "${todo.text}"`);
    }
  };

  const handleTodoEdit = (id: string, text: string, dueDate: string | null) => {
    editTodo(id, text, dueDate);
    addSystemMessage(`You updated: "${text}"`);
    success('Todo updated');
  };

  const handleTodoDelete = (id: string) => {
    const todo = state.activeList?.todos.find((t) => t.id === id);
    if (todo) {
      deleteTodo(id);
      addSystemMessage(`You deleted: "${todo.text}"`);
    }
  };

  const handleTodoAdd = (text: string, dueDate: string | null) => {
    addTodo(text, dueDate);
    addSystemMessage(`You added: "${text}"${dueDate ? ` (due: ${dueDate})` : ''}`);
    success('Todo added');
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    reorderTodos(fromIndex, toIndex);
    addSystemMessage('You reordered the tasks');
  };

  // Announcement for screen readers
  const latestSystemMessage = state.messages
    .filter((m) => m.role === 'system')
    .slice(-1)[0]?.content || '';

  return (
    <>
      <ConnectionStatus />
      <LiveRegion message={latestSystemMessage} />
      <AppLayout
      header={
        <Header
          lists={availableLists.map((l) => ({ filename: l.filename, name: l.name }))}
          activeList={activeList?.filename || null}
          onListChange={switchToList}
          onNewList={handleNewList}
          onDeleteList={handleDeleteList}
        />
      }
        leftPanel={
          <ChatPanel
            messages={state.messages}
            isLoading={llmLoading}
            onSendMessage={handleSendMessage}
            onClearContext={handleClearContext}
            inputRef={chatInputRef}
            pendingConfirmation={
              state.pendingConfirmation
                ? {
                    title: 'Confirm Action',
                    message: state.pendingConfirmation.message,
                    details: state.pendingConfirmation.details,
                    onConfirm: confirmAction,
                    onCancel: cancelConfirmation,
                  }
                : undefined
            }
            error={
              state.error
                ? {
                    ...state.error,
                    onDismiss: clearError,
                    onRetry: undefined,
                  }
                : undefined
            }
          />
        }
        rightPanel={
          activeList ? (
            <TodoPanel
              listName={activeList.name}
              todos={activeList.todos}
              editingId={state.editingTodoId}
              onToggleDone={handleTodoToggle}
              onEdit={setEditingTodo}
              onSaveEdit={handleTodoEdit}
              onCancelEdit={() => setEditingTodo(null)}
              onDelete={handleTodoDelete}
              onAdd={handleTodoAdd}
              onReorder={handleReorder}
              addTodoRef={addTodoRef}
            />
          ) : (
            <div style={{ padding: 20, color: '#8b949e' }}>
              {listsLoading ? 'Loading...' : 'No list selected'}
            </div>
          )
        }
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
};

export const App: FC = () => {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
};
