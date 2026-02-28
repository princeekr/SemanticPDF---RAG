import React, { useState } from 'react';
import Logo from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';
import { useChat } from '@/context/ChatContext';
import { useToast } from '@/hooks/use-toast';
import { Plus, FileText, LogOut, X, MessageSquare } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface ChatSidebarProps {
  onClose: () => void;
}

const ChatSidebar = ({ onClose }: ChatSidebarProps) => {
  const { logout, user } = useAuth();
  const { sessions, activeSessionId, createNewChat, setActiveSession } = useChat();
  const { toast } = useToast();

  const handleLogout = () => {
    logout();
    toast({ title: 'Signed out', description: 'You have been logged out successfully.' });
  };

  return (
    <div className="w-72 h-full bg-sidebar flex flex-col border-r border-sidebar-border">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <Logo size="sm" />
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors lg:hidden">
          <X className="w-4 h-4 text-sidebar-foreground" />
        </button>
      </div>

      {/* New Chat */}
      <div className="px-3 mb-2">
        <button onClick={createNewChat}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl border border-sidebar-border text-sm text-sidebar-foreground hover:bg-sidebar-accent transition-colors">
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {/* Chat Sessions */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        <p className="text-xs font-medium text-muted-foreground px-2 py-2 uppercase tracking-wider">Chats</p>
        {sessions.length === 0 && (
          <p className="text-xs text-muted-foreground px-2 py-4 text-center">No chats yet</p>
        )}
        {sessions.map(session => (
          <button key={session.id} onClick={() => setActiveSession(session.id)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-left transition-colors truncate ${
              session.id === activeSessionId ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
            }`}>
            <MessageSquare className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{session.title}</span>
          </button>
        ))}

        {sessions.filter(s => s.pdfName).length > 0 && (
          <>
            <p className="text-xs font-medium text-muted-foreground px-2 py-2 mt-4 uppercase tracking-wider">Uploaded PDFs</p>
            {sessions.filter(s => s.pdfName).map(s => (
              <div key={s.id + '-pdf'} className="flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{s.pdfName}</span>
              </div>
            ))}
          </>
        )}
      </div>

      {/* User & Logout */}
      <div className="p-3 border-t border-sidebar-border">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-semibold text-primary">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email || ''}</p>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors" title="Logout">
                <LogOut className="w-4 h-4 text-muted-foreground" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>Sign out?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to sign out of SemanticPDF? Your chat history will not be saved.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="border-border hover:bg-muted">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleLogout} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Sign Out
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
};

export default ChatSidebar;
