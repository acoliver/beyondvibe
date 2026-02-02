import { FC } from 'react';
import { Todo } from '@/types';
import { isOverdue } from '@/utils';
import styles from './TodoItem.module.css';

interface TodoItemProps {
  todo: Todo;
  onToggleDone: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const TodoItem: FC<TodoItemProps> = ({
  todo,
  onToggleDone,
  onEdit,
  onDelete,
}) => {
  const overdue = !todo.done && isOverdue(todo.dueDate);

  const classNames = [
    styles.item,
    todo.done && styles.done,
    overdue && styles.overdue,
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames}>
      <span className={styles.dragHandle}>⋮⋮</span>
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
