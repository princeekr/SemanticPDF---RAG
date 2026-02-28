import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { sendChatMessage } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  pdfName?: string;
}

interface ChatContextType {
  sessions: ChatSession[];
  activeSessionId: string | null;
  activeSession: ChatSession | null;
  uploadedPdf: string | null;
  setUploadedPdf: (name: string | null) => void;
  createNewChat: () => void;
  setActiveSession: (id: string) => void;
  sendMessage: (content: string) => void;
  greetingVisible: boolean;
}

const ChatContext = createContext<ChatContextType | null>(null);

export const useChat = () => {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
};

// Inner component so we can use the useToast hook
const ChatProviderInner = ({ children }: { children: ReactNode }) => {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [uploadedPdf, setUploadedPdf] = useState<string | null>(null);
  const [greetingVisible, setGreetingVisible] = useState(true);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  const createNewChat = useCallback(() => {
    const id = Date.now().toString();
    const newSession: ChatSession = { id, title: 'New Chat', messages: [], pdfName: uploadedPdf || undefined };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(id);
    setGreetingVisible(true);
  }, [uploadedPdf]);

  const sendMessage = useCallback((content: string) => {
    if (!activeSessionId) return;
    setGreetingVisible(false);

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content, timestamp: new Date() };

    // Capture the session id for the closure
    const sessionId = activeSessionId;

    setSessions(prev => prev.map(s => {
      if (s.id !== sessionId) return s;
      const updatedMessages = [...s.messages, userMsg];
      const title = s.messages.length === 0 ? content.slice(0, 40) : s.title;
      return { ...s, messages: updatedMessages, title };
    }));

    // Call the real RAG backend
    sendChatMessage(content)
      .then(result => {
        const aiMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: result.answer,
          timestamp: new Date(),
        };
        setSessions(prev => prev.map(s => {
          if (s.id !== sessionId) return s;
          return { ...s, messages: [...s.messages, aiMsg] };
        }));
      })
      .catch((err: unknown) => {
        const errMessage = err instanceof Error ? err.message : 'Failed to get a response from the backend.';
        // Show error toast
        toast({ title: 'Chat error', description: errMessage, variant: 'destructive' });
        // Show error as AI message so the user sees it inline
        const errorMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: `⚠️ ${errMessage}`,
          timestamp: new Date(),
        };
        setSessions(prev => prev.map(s => {
          if (s.id !== sessionId) return s;
          return { ...s, messages: [...s.messages, errorMsg] };
        }));
      });
  }, [activeSessionId, toast]);

  return (
    <ChatContext.Provider value={{
      sessions, activeSessionId, activeSession, uploadedPdf, setUploadedPdf,
      createNewChat, setActiveSession: setActiveSessionId, sendMessage, greetingVisible
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export const ChatProvider = ({ children }: { children: ReactNode }) => {
  return <ChatProviderInner>{children}</ChatProviderInner>;
};
