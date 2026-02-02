import { FC, RefObject } from 'react';
import { Todo } from '@/types';
import { SortableTodoList } from './SortableTodoList';
import { EmptyState } from './EmptyState';
import styles from './TodoPanel.module.css';

interface TodoPanelProps {
  listName: string;
  todos: Todo[];
  editingId: string | null;
  onToggleDone: (id: string) => void;
  onEdit: (id: string) => void;
  onSaveEdit: (id: string, text: string, dueDate: string | null) => void;
  onCancelEdit: () => void;
  onDelete: (id: string) => void;
  onAdd: (text: string, dueDate: string | null) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  addTodoRef?: RefObject<HTMLButtonElement>;
}

export const TodoPanel: FC<TodoPanelProps> = ({
  listName,
  todos,
  editingId,
  onToggleDone,
  onEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  onAdd,
  onReorder,
  addTodoRef,
}) => {
  const activeTodos = todos.filter((t) => !t.done);
  const completedTodos = todos.filter((t) => t.done);

  if (todos.length === 0 && !editingId) {
    return (
      <div className={styles.panel}>
        <div className={styles.header}>
          <h2>{listName}</h2>
          <span className={styles.count}>0 tasks</span>
        </div>
        <EmptyState />
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2>{listName}</h2>
        <span className={styles.count}>
          {activeTodos.length} active, {completedTodos.length} completed
        </span>
      </div>
      <SortableTodoList
        todos={todos}
        editingId={editingId}
        onToggleDone={onToggleDone}
        onEdit={onEdit}
        onSaveEdit={onSaveEdit}
        onCancelEdit={onCancelEdit}
        onDelete={onDelete}
        onAdd={onAdd}
        onReorder={onReorder}
        addTodoRef={addTodoRef}
      />
    </div>
  );
};
