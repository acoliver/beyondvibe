import { FC } from 'react';
import { ChatMessage as ChatMessageType } from '@/types';
import styles from './ChatMessage.module.css';

interface ChatMessageProps {
  message: ChatMessageType;
}

export const ChatMessage: FC<ChatMessageProps> = ({ message }) => {
  const classNames = [
    styles.message,
    styles[message.role],
  ].join(' ');

  return (
    <div className={classNames}>
      {message.content}
    </div>
  );
};
