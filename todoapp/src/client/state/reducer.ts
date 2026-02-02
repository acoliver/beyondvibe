import type { AppState, AppAction } from '@/types';
import { generateId, nowTimestamp } from '@/utils';

export const initialState: AppState = {
  availableLists: [],
  activeList: null,
  isLoadingLists: false,
  editingTodoId: null,
  messages: [],
  isLlmLoading: false,
  pendingConfirmation: null,
  error: null,
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // List actions
    case 'SET_AVAILABLE_LISTS':
      return { ...state, availableLists: action.payload };

    case 'SET_ACTIVE_LIST':
      return { ...state, activeList: action.payload, editingTodoId: null };

    case 'SET_LOADING_LISTS':
      return { ...state, isLoadingLists: action.payload };

    // Todo actions
    case 'ADD_TODO': {
      if (!state.activeList) return state;
      const maxOrder = Math.max(0, ...state.activeList.todos.map((t) => t.order));
      const newTodo = {
        id: generateId(),
        text: action.payload.text,
        dueDate: action.payload.dueDate,
        done: false,
        order: maxOrder + 1,
      };
      return {
        ...state,
        activeList: {
          ...state.activeList,
          updatedAt: nowTimestamp(),
          todos: [...state.activeList.todos, newTodo],
        },
      };
    }

    case 'EDIT_TODO': {
      if (!state.activeList) return state;
      return {
        ...state,
        activeList: {
          ...state.activeList,
          updatedAt: nowTimestamp(),
          todos: state.activeList.todos.map((todo) =>
            todo.id === action.payload.id
              ? { ...todo, text: action.payload.text, dueDate: action.payload.dueDate }
              : todo
          ),
        },
        editingTodoId: null,
      };
    }

    case 'DELETE_TODO': {
      if (!state.activeList) return state;
      return {
        ...state,
        activeList: {
          ...state.activeList,
          updatedAt: nowTimestamp(),
          todos: state.activeList.todos.filter((todo) => todo.id !== action.payload),
        },
      };
    }

    case 'TOGGLE_TODO_DONE': {
      if (!state.activeList) return state;
      return {
        ...state,
        activeList: {
          ...state.activeList,
          updatedAt: nowTimestamp(),
          todos: state.activeList.todos.map((todo) =>
            todo.id === action.payload ? { ...todo, done: !todo.done } : todo
          ),
        },
      };
    }

    case 'REORDER_TODOS': {
      if (!state.activeList) return state;
      const { fromIndex, toIndex } = action.payload;
      
      // Separate active and completed todos
      const activeTodos = state.activeList.todos
        .filter((t) => !t.done)
        .sort((a, b) => a.order - b.order);
      const completedTodos = state.activeList.todos
        .filter((t) => t.done)
        .sort((a, b) => a.order - b.order);
      
      // Reorder only active todos
      const [movedTodo] = activeTodos.splice(fromIndex, 1);
      activeTodos.splice(toIndex, 0, movedTodo);
      
      // Reassign order values for active todos
      const reorderedActive = activeTodos.map((todo, index) => ({
        ...todo,
        order: index + 1,
      }));
      
      // Reassign order values for completed todos to come after active
      const reorderedCompleted = completedTodos.map((todo, index) => ({
        ...todo,
        order: reorderedActive.length + index + 1,
      }));

      return {
        ...state,
        activeList: {
          ...state.activeList,
          updatedAt: nowTimestamp(),
          todos: [...reorderedActive, ...reorderedCompleted],
        },
      };
    }

    case 'SET_EDITING_TODO':
      return { ...state, editingTodoId: action.payload };

    // Chat actions
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'SET_LLM_LOADING':
      return { ...state, isLlmLoading: action.payload };

    case 'SET_PENDING_CONFIRMATION':
      return { ...state, pendingConfirmation: action.payload };

    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] };

    // Error actions
    case 'SET_ERROR':
      return { ...state, error: action.payload };

    case 'CLEAR_ERROR':
      return { ...state, error: null };

    default:
      return state;
  }
}
