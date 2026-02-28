import React, { useRef, useEffect, useState } from 'react';
import Logo from '@/components/Logo';
import { useChat } from '@/context/ChatContext';
import { useAuth } from '@/context/AuthContext';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import PdfUpload from './PdfUpload';
import Greeting from './Greeting';
import TypingIndicator from './TypingIndicator';

const ChatArea = () => {
  const { activeSession, greetingVisible, sendMessage, uploadedPdf } = useChat();
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  const messages = activeSession?.messages || [];

  // Auto scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, isTyping]);

  // Detect typing (AI response pending)
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (lastMsg?.role === 'user') {
      setIsTyping(true);
    } else {
      setIsTyping(false);
    }
  }, [messages]);

  const handleSend = (content: string) => {
    sendMessage(content);
  };

  if (!activeSession) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="animate-fade-up text-center max-w-md flex flex-col items-center">
          <Logo size="xl" showText={false} />
          <h2 className="text-xl font-semibold text-foreground mb-2 mt-6">SemanticPDF</h2>
          <p className="text-muted-foreground text-sm mb-6">Upload a PDF and start asking questions. Create a new chat to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* PDF Upload */}
      <PdfUpload />

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-1">
          {greetingVisible && messages.length === 0 && user && (
            <Greeting name={user.name} />
          )}

          {messages.map((msg, i) => (
            <ChatMessage key={msg.id} message={msg} index={i} />
          ))}

          {isTyping && <TypingIndicator />}
        </div>
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={!uploadedPdf} />
    </div>
  );
};

export default ChatArea;
