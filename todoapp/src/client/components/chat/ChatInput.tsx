import { FC, RefObject, useState, KeyboardEvent } from 'react';
import { Button } from '../shared';
import styles from './ChatInput.module.css';

interface ChatInputProps {
  onSend: (content: string) => void;
  onClearContext: () => void;
  disabled?: boolean;
  inputRef?: RefObject<HTMLTextAreaElement>;
}

export const ChatInput: FC<ChatInputProps> = ({
  onSend,
  onClearContext,
  disabled,
  inputRef,
}) => {
  const [value, setValue] = useState('');

  const handleSend = () => {
    const trimmed = value.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setValue('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.inputRow}>
        <textarea
          ref={inputRef}
          className={styles.input}
          placeholder="Type a message..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          rows={1}
          aria-label="Type your message"
        />
        <Button variant="primary" onClick={handleSend} disabled={disabled || !value.trim()} aria-label="Send message">
          Send
        </Button>
      </div>
      <button className={styles.clearContext} onClick={onClearContext} type="button" aria-label="Clear chat context">
        Clear chat context
      </button>
    </div>
  );
};
