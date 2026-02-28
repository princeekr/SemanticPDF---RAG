import React from 'react';
import { Message } from '@/context/ChatContext';
import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
  index: number;
}

const ChatMessage = ({ message, index }: ChatMessageProps) => {
  const isUser = message.role === 'user';

  return (
    <div
      className="animate-message-in py-3"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
        {!isUser && (
          <div className="w-8 h-8 rounded-xl bg-chat-ai-bg flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-4 h-4 text-primary" />
          </div>
        )}
        <div className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-chat-user-bg text-chat-user-fg rounded-br-md'
            : 'bg-chat-ai-bg text-chat-ai-fg rounded-bl-md'
        }`}>
          {message.content}
        </div>
        {isUser && (
          <div className="w-8 h-8 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
            <User className="w-4 h-4 text-primary" />
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
