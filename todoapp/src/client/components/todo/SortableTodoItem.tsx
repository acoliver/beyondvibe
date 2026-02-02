import { FC } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Todo } from '@/types';
import { isOverdue } from '@/utils';
import styles from './TodoItem.module.css';

interface SortableTodoItemProps {
  todo: Todo;
  onToggleDone: () => void;
  onEdit: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

export const SortableTodoItem: FC<SortableTodoItemProps> = ({
  todo,
  onToggleDone,
  onEdit,
  onDelete,
  disabled,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const overdue = !todo.done && isOverdue(todo.dueDate);

  const classNames = [
    styles.item,
    todo.done && styles.done,
    overdue && styles.overdue,
    isDragging && styles.dragging,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={setNodeRef} style={style} className={classNames}>
      {!disabled && (
        <span className={styles.dragHandle} {...attributes} {...listeners}>
          ::
        </span>
      )}
      <button
        className={`${styles.checkbox} ${todo.done ? styles.checked : ''}`}
        onClick={onToggleDone}
        aria-label={todo.done ? 'Mark as incomplete' : 'Mark as complete'}
      >
        {todo.done && '[OK]'}
      </button>
      <div className={styles.content}>
        <div className={styles.text}>{todo.text}</div>
        {todo.dueDate && (
          <div className={`${styles.dueDate} ${overdue ? styles.overdueDue : ''}`}>
            {todo.dueDate}
            {overdue && ' (overdue)'}
          </div>
        )}
      </div>
      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={onEdit} aria-label="Edit">
          Edit
        </button>
        <button
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          onClick={onDelete}
          aria-label="Delete"
        >
          Delete
        </button>
      </div>
    </div>
  );
};
