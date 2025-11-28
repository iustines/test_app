'use client';

import { useState } from 'react';
import { readStreamableValue } from 'ai/rsc';
import { chatAction } from '@/app/actions';
import { Send, Bot, User } from 'lucide-react';
import styles from './chat.module.scss';
import { clsx } from 'clsx'; // Assuming clsx is still useful for conditional classes, though pure sass classes are preferred.

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function Chat() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // Create a placeholder for the assistant's response
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      const { output } = await chatAction(userMessage);

      let accumulatedResponse = '';
      for await (const delta of readStreamableValue(output)) {
        accumulatedResponse += delta;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastMessage = newMessages[newMessages.length - 1];
          if (lastMessage.role === 'assistant') {
            lastMessage.content = accumulatedResponse;
          }
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Error streaming response:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.messagesArea}>
        {messages.length === 0 && (
          <div className={styles.emptyState}>
            <Bot size={48} className="mb-2" />
            <p>Ask me anything about AWS Bedrock!</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={clsx(
              styles.messageRow,
              m.role === 'user' ? styles.user : styles.assistant
            )}
          >
            <div
              className={clsx(
                styles.messageBubble,
                m.role === 'user' ? styles.user : styles.assistant
              )}
            >
              <div className={styles.iconWrapper}>
                {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={styles.content}>{m.content}</div>
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
           <div className={styles.messageRow}>
             <div className={styles.loadingBubble}>
               <Bot size={16} className="mr-2" />
               <div className={styles.animatePulse}>Thinking...</div>
             </div>
           </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className={styles.submitButton}
        >
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}
