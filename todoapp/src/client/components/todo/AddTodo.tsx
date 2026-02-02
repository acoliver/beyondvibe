import { FC, RefObject, useState } from 'react';
import { Button, Input } from '../shared';
import styles from './AddTodo.module.css';

interface AddTodoProps {
  onAdd: (text: string, dueDate: string | null) => void;
  addTodoRef?: RefObject<HTMLButtonElement>;
}

export const AddTodo: FC<AddTodoProps> = ({ onAdd, addTodoRef }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleAdd = () => {
    if (text.trim()) {
      onAdd(text.trim(), dueDate.trim() || null);
      setText('');
      setDueDate('');
      setIsAdding(false);
    }
  };

  const handleCancel = () => {
    setText('');
    setDueDate('');
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <button
        ref={addTodoRef}
        className={styles.addButton}
        onClick={() => setIsAdding(true)}
        aria-label="Add a new task"
      >
        <span>+</span>
        <span>Add a task...</span>
      </button>
    );
  }

  return (
    <div className={styles.form}>
      <Input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What needs to be done?"
        autoFocus
      />
      <Input
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        placeholder="Due date (optional): yyyy.mm.dd or yyyy.mm.dd:hh:mm"
      />
      <div className={styles.actions}>
        <Button variant="primary" size="sm" onClick={handleAdd} disabled={!text.trim()}>
          Add
        </Button>
        <Button size="sm" onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
};
