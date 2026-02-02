import { useCallback, useEffect } from 'react';
import { useApp } from '../state';
import { useApi } from './useApi';
import { useAutoSave } from './useAutoSave';

export function useListManager() {
  const { state, dispatch, addSystemMessage } = useApp();
  const { fetchLists, fetchList, createList, deleteList } = useApi();

  // Auto-save active list
  useAutoSave(state.activeList);

  // Load available lists on mount
  useEffect(() => {
    loadAvailableLists();
  }, []);

  const loadAvailableLists = useCallback(async () => {
    dispatch({ type: 'SET_LOADING_LISTS', payload: true });

    const result = await fetchLists();

    if (result.success && result.data) {
      dispatch({ type: 'SET_AVAILABLE_LISTS', payload: result.data });

      // Load the most recent list if none active
      if (!state.activeList && result.data.length > 0) {
        await switchToList(result.data[0].filename);
      } else if (!state.activeList) {
        // Create a default list if none exist
        await handleCreateList('New List');
      }
    }

    dispatch({ type: 'SET_LOADING_LISTS', payload: false });
  }, [state.activeList]);

  const switchToList = useCallback(
    async (filename: string) => {
      dispatch({ type: 'SET_LOADING_LISTS', payload: true });

      const result = await fetchList(filename);

      if (result.success && result.data) {
        dispatch({ type: 'SET_ACTIVE_LIST', payload: result.data });
        addSystemMessage(`Switched to list: "${result.data.name}"`);
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: {
            title: 'Load Error',
            message: `Failed to load list: ${filename}`,
            details: result.error,
          },
        });
      }

      dispatch({ type: 'SET_LOADING_LISTS', payload: false });
    },
    [dispatch, fetchList, addSystemMessage]
  );

  const handleCreateList = useCallback(
    async (name: string) => {
      dispatch({ type: 'SET_LOADING_LISTS', payload: true });

      const result = await createList(name);

      if (result.success && result.data) {
        // Refresh available lists
        await loadAvailableLists();
        // Switch to new list
        dispatch({ type: 'SET_ACTIVE_LIST', payload: result.data });
        addSystemMessage(`Created new list: "${name}"`);
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: {
            title: 'Create Error',
            message: `Failed to create list: ${name}`,
            details: result.error,
          },
        });
      }

      dispatch({ type: 'SET_LOADING_LISTS', payload: false });
    },
    [dispatch, createList, loadAvailableLists, addSystemMessage]
  );

  const handleDeleteList = useCallback(
    async (filename: string) => {
      const listMeta = state.availableLists.find((l) => l.filename === filename);
      if (!listMeta) return;

      dispatch({ type: 'SET_LOADING_LISTS', payload: true });

      const result = await deleteList(filename);

      if (result.success) {
        addSystemMessage(`Deleted list: "${listMeta.name}"`);

        // Refresh available lists
        const listsResult = await fetchLists();
        if (listsResult.success && listsResult.data) {
          dispatch({ type: 'SET_AVAILABLE_LISTS', payload: listsResult.data });

          // If deleted the active list, switch to another
          if (state.activeList?.filename === filename) {
            if (listsResult.data.length > 0) {
              await switchToList(listsResult.data[0].filename);
            } else {
              // Create a default list
              await handleCreateList('New List');
            }
          }
        }
      } else {
        dispatch({
          type: 'SET_ERROR',
          payload: {
            title: 'Delete Error',
            message: `Failed to delete list: ${listMeta.name}`,
            details: result.error,
          },
        });
      }

      dispatch({ type: 'SET_LOADING_LISTS', payload: false });
    },
    [
      state.availableLists,
      state.activeList,
      dispatch,
      deleteList,
      fetchLists,
      switchToList,
      handleCreateList,
      addSystemMessage,
    ]
  );

  const handleConfirmAction = useCallback(async () => {
    const confirmation = state.pendingConfirmation;
    if (!confirmation) return;

    switch (confirmation.type) {
      case 'create_list':
        await handleCreateList(confirmation.data.name as string);
        break;
      case 'load_list':
        await switchToList(confirmation.data.filename as string);
        break;
      case 'delete_list':
        await handleDeleteList(confirmation.data.filename as string);
        break;
    }

    dispatch({ type: 'SET_PENDING_CONFIRMATION', payload: null });
  }, [
    state.pendingConfirmation,
    handleCreateList,
    switchToList,
    handleDeleteList,
    dispatch,
  ]);

  return {
    availableLists: state.availableLists,
    activeList: state.activeList,
    isLoading: state.isLoadingLists,
    switchToList,
    createList: handleCreateList,
    deleteList: handleDeleteList,
    confirmAction: handleConfirmAction,
    refreshLists: loadAvailableLists,
  };
}
