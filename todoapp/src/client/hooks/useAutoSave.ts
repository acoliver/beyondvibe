import { useEffect, useRef } from 'react';
import type { TodoList } from '@/types';
import { useApi } from './useApi';

const DEBOUNCE_MS = 1000;

export function useAutoSave(activeList: TodoList | null) {
  const { updateList } = useApi();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeList || !activeList.filename) return;

    const serialized = JSON.stringify(activeList);

    // Skip if nothing changed
    if (serialized === lastSavedRef.current) return;

    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Debounce the save
    timeoutRef.current = setTimeout(async () => {
      const result = await updateList(activeList);
      if (result.success) {
        lastSavedRef.current = serialized;
        console.log(`Auto-saved: ${activeList.name}`);
      } else {
        console.error(`Auto-save failed: ${result.error}`);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [activeList, updateList]);
}
