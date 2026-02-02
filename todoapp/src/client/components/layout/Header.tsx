import { FC } from 'react';
import { Button } from '../shared';
import styles from './Header.module.css';

interface HeaderProps {
  lists: Array<{ filename: string; name: string }>;
  activeList: string | null;
  onListChange: (filename: string) => void;
  onNewList: () => void;
  onDeleteList: () => void;
}

export const Header: FC<HeaderProps> = ({
  lists,
  activeList,
  onListChange,
  onNewList,
  onDeleteList,
}) => {
  return (
    <>
      <div className={styles.listSelector}>
        <select
          className={styles.listDropdown}
          value={activeList || ''}
          onChange={(e) => onListChange(e.target.value)}
          aria-label="Select a todo list"
        >
          {lists.length === 0 && (
            <option value="">No lists</option>
          )}
          {lists.map((list) => (
            <option key={list.filename} value={list.filename}>
              {list.name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.actions}>
        <Button variant="primary" onClick={onNewList}>
          + New List
        </Button>
        <Button variant="danger" onClick={onDeleteList} disabled={!activeList}>
          Delete List
        </Button>
      </div>
    </>
  );
};
