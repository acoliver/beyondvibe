import { useEffect, useCallback } from 'react';

interface Shortcuts {
  onNewTodo?: () => void;
  onNewList?: () => void;
  onFocusChat?: () => void;
  onEscape?: () => void;
}

export function useKeyboardShortcuts(shortcuts: Shortcuts) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Check for modifier key (Cmd on Mac, Ctrl otherwise)
      const modifier = event.metaKey || event.ctrlKey;

      // Ignore if typing in an input
      const target = event.target as HTMLElement;
      const isInput = ['INPUT', 'TEXTAREA'].includes(target.tagName);

      // Cmd/Ctrl + N: New todo
      if (modifier && event.key === 'n' && !event.shiftKey && !isInput) {
        event.preventDefault();
        shortcuts.onNewTodo?.();
        return;
      }

      // Cmd/Ctrl + Shift + N: New list
      if (modifier && event.key === 'N' && event.shiftKey && !isInput) {
        event.preventDefault();
        shortcuts.onNewList?.();
        return;
      }

      // Cmd/Ctrl + /: Focus chat
      if (modifier && event.key === '/' && !isInput) {
        event.preventDefault();
        shortcuts.onFocusChat?.();
        return;
      }

      // Escape: Cancel current action
      if (event.key === 'Escape') {
        shortcuts.onEscape?.();
        return;
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}
