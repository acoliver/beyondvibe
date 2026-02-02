import { FC, RefObject, useEffect, useRef } from 'react';
import { ChatMessage as ChatMessageType } from '@/types';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ConfirmationCard } from './ConfirmationCard';
import { ErrorCard } from './ErrorCard';
import styles from './ChatPanel.module.css';

interface PendingConfirmation {
  title: string;
  message: string;
  details?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

interface ErrorInfo {
  title: string;
  message: string;
  details?: string;
  onDismiss: () => void;
  onRetry?: () => void;
}

interface ChatPanelProps {
  messages: ChatMessageType[];
  isLoading: boolean;
  onSendMessage: (content: string) => void;
  onClearContext: () => void;
  inputRef?: RefObject<HTMLTextAreaElement>;
  pendingConfirmation?: PendingConfirmation;
  error?: ErrorInfo;
}

export const ChatPanel: FC<ChatPanelProps> = ({
  messages,
  isLoading,
  onSendMessage,
  onClearContext,
  inputRef,
  pendingConfirmation,
  error,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingConfirmation, error]);

  return (
    <div className={styles.panel}>
      <div className={styles.messages}>
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}

        {pendingConfirmation && (
          <ConfirmationCard
            title={pendingConfirmation.title}
            message={pendingConfirmation.message}
            details={pendingConfirmation.details}
            onConfirm={pendingConfirmation.onConfirm}
            onCancel={pendingConfirmation.onCancel}
          />
        )}

        {error && (
          <ErrorCard
            title={error.title}
            message={error.message}
            details={error.details}
            onRetry={error.onRetry}
            onDismiss={error.onDismiss}
          />
        )}

        {isLoading && <TypingIndicator />}

        <div ref={messagesEndRef} />
      </div>
      <ChatInput
        onSend={onSendMessage}
        onClearContext={onClearContext}
        disabled={isLoading || !!pendingConfirmation}
        inputRef={inputRef}
      />
    </div>
  );
};

const TypingIndicator: FC = () => (
  <div className={styles.typing}>
    <div className={styles.typingDot} />
    <div className={styles.typingDot} />
    <div className={styles.typingDot} />
  </div>
);
