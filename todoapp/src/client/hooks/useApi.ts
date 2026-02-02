import { useCallback } from 'react';
import type { TodoList, TodoListMeta } from '@/types';

interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export function useApi() {
  const fetchLists = useCallback(async (): Promise<ApiResult<TodoListMeta[]>> => {
    try {
      const response = await fetch('/api/lists');
      return response.json();
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
      };
    }
  }, []);

  const fetchList = useCallback(
    async (filename: string): Promise<ApiResult<TodoList>> => {
      try {
        const response = await fetch(`/api/lists/${filename}`);
        return response.json();
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Network error',
        };
      }
    },
    []
  );

  const createList = useCallback(
    async (name: string): Promise<ApiResult<TodoList>> => {
      try {
        const response = await fetch('/api/lists', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name }),
        });
        return response.json();
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Network error',
        };
      }
    },
    []
  );

  const updateList = useCallback(
    async (list: TodoList): Promise<ApiResult<TodoList>> => {
      try {
        const response = await fetch(`/api/lists/${list.filename}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(list),
        });
        return response.json();
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Network error',
        };
      }
    },
    []
  );

  const deleteList = useCallback(
    async (filename: string): Promise<ApiResult<{ deleted: boolean }>> => {
      try {
        const response = await fetch(`/api/lists/${filename}`, {
          method: 'DELETE',
        });
        return response.json();
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Network error',
        };
      }
    },
    []
  );

  return {
    fetchLists,
    fetchList,
    createList,
    updateList,
    deleteList,
  };
}
