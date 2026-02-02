import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  ReactNode,
  FC,
  Dispatch,
} from 'react';
import type { AppState, AppAction, ChatMessage } from '@/types';
import { appReducer, initialState } from './reducer';
import { generateId } from '@/utils';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<AppAction>;
  
  // Convenience actions
  addTodo: (text: string, dueDate: string | null) => void;
  editTodo: (id: string, text: string, dueDate: string | null) => void;
  deleteTodo: (id: string) => void;
  toggleTodoDone: (id: string) => void;
  reorderTodos: (fromIndex: number, toIndex: number) => void;
  setEditingTodo: (id: string | null) => void;
  
  addUserMessage: (content: string) => void;
  addAssistantMessage: (content: string) => void;
  addSystemMessage: (content: string) => void;
  clearMessages: () => void;
  
  setError: (title: string, message: string, details?: string) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Todo actions
  const addTodo = useCallback((text: string, dueDate: string | null) => {
    dispatch({ type: 'ADD_TODO', payload: { text, dueDate } });
  }, []);

  const editTodo = useCallback((id: string, text: string, dueDate: string | null) => {
    dispatch({ type: 'EDIT_TODO', payload: { id, text, dueDate } });
  }, []);

  const deleteTodo = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TODO', payload: id });
  }, []);

  const toggleTodoDone = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_TODO_DONE', payload: id });
  }, []);

  const reorderTodos = useCallback((fromIndex: number, toIndex: number) => {
    dispatch({ type: 'REORDER_TODOS', payload: { fromIndex, toIndex } });
  }, []);

  const setEditingTodo = useCallback((id: string | null) => {
    dispatch({ type: 'SET_EDITING_TODO', payload: id });
  }, []);

  // Message actions
  const addUserMessage = useCallback((content: string) => {
    const message: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const addAssistantMessage = useCallback((content: string) => {
    const message: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const addSystemMessage = useCallback((content: string) => {
    const message: ChatMessage = {
      id: generateId(),
      role: 'system',
      content,
      timestamp: Date.now(),
    };
    dispatch({ type: 'ADD_MESSAGE', payload: message });
  }, []);

  const clearMessages = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  }, []);

  // Error actions
  const setError = useCallback((title: string, message: string, details?: string) => {
    dispatch({ type: 'SET_ERROR', payload: { title, message, details } });
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: 'CLEAR_ERROR' });
  }, []);

  const value: AppContextValue = {
    state,
    dispatch,
    addTodo,
    editTodo,
    deleteTodo,
    toggleTodoDone,
    reorderTodos,
    setEditingTodo,
    addUserMessage,
    addAssistantMessage,
    addSystemMessage,
    clearMessages,
    setError,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
