import { FC, useState } from 'react';
import { Todo } from '@/types';
import { Button, Input } from '../shared';
import styles from './TodoItemEdit.module.css';

interface TodoItemEditProps {
  todo: Todo;
  onSave: (text: string, dueDate: string | null) => void;
  onCancel: () => void;
}

export const TodoItemEdit: FC<TodoItemEditProps> = ({
  todo,
  onSave,
  onCancel,
}) => {
  const [text, setText] = useState(todo.text);
  const [dueDate, setDueDate] = useState(todo.dueDate || '');

  const handleSave = () => {
    if (text.trim()) {
      onSave(text.trim(), dueDate.trim() || null);
    }
  };

  return (
    <div className={styles.item}>
      <span className={styles.dragHandle}>⋮⋮</span>
      <div className={styles.checkbox} />
      <div className={styles.form}>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Todo text..."
          autoFocus
          aria-label="Edit todo text"
        />
        <Input
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          placeholder="Due date (yyyy.mm.dd or yyyy.mm.dd:hh:mm)"
          aria-label="Edit due date"
        />
        <div className={styles.actions}>
          <Button variant="primary" size="sm" onClick={handleSave}>
            Save
          </Button>
          <Button size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};
