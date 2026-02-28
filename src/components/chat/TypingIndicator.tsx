import React from 'react';
import { Bot } from 'lucide-react';

const TypingIndicator = () => (
  <div className="flex gap-3 py-3 animate-message-in">
    <div className="w-8 h-8 rounded-xl bg-chat-ai-bg flex items-center justify-center shrink-0">
      <Bot className="w-4 h-4 text-primary" />
    </div>
    <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-chat-ai-bg flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot" style={{ animationDelay: '0s' }} />
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot" style={{ animationDelay: '0.2s' }} />
      <span className="w-2 h-2 rounded-full bg-muted-foreground animate-typing-dot" style={{ animationDelay: '0.4s' }} />
    </div>
  </div>
);

export default TypingIndicator;
