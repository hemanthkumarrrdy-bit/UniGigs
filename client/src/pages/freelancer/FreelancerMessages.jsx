import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  MessageSquare,
  Send,
  User,
  Paperclip,
  Check,
  CheckCheck,
  Search,
  Loader2
} from 'lucide-react';

export default function FreelancerMessages() {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const messagesEndRef = useRef(null);

  const loadConversations = () => {
    api.get('/conversations')
      .then((res) => {
        if (res.data.success) {
          const list = res.data.conversations || [];
          setConversations(list);
          if (!activeConv && list.length > 0) {
            setActiveConv(list[0]);
          }
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingConvs(false));
  };

  useEffect(() => {
    loadConversations();
  }, []);

  // Fetch messages when active conversation changes
  useEffect(() => {
    if (!activeConv) return;
    setLoadingMsgs(true);

    if (socket) {
      socket.emit('join_conversation', activeConv.id);
    }

    api.get(`/conversations/${activeConv.id}/messages`)
      .then((res) => {
        if (res.data.success) {
          setMessages(res.data.messages || []);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingMsgs(false));

    return () => {
      if (socket) {
        socket.emit('leave_conversation', activeConv.id);
      }
    };
  }, [activeConv?.id, socket]);

  // Listen to new incoming messages via Socket.IO
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMsg) => {
      if (newMsg.conversation_id === activeConv?.id) {
        setMessages((prev) => (prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]));
      }
      // Update snippet in conversation list
      setConversations((prev) =>
        prev.map((c) =>
          c.id === newMsg.conversation_id
            ? { ...c, last_message: newMsg.message, last_message_at: newMsg.created_at }
            : c
        )
      );
    };

    socket.on('new_message', handleNewMessage);

    return () => {
      socket.off('new_message', handleNewMessage);
    };
  }, [socket, activeConv?.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConv) return;

    const textToSend = inputText.trim();
    setInputText('');

    try {
      // Send via socket first for instant delivery
      if (socket) {
        await socket.emit('send_message', {
          conversationId: activeConv.id,
          senderId: user.id,
          text: textToSend,
          recipientId: activeConv.recipient?.id
        });
      } else {
        // Fallback HTTP
        await api.post(`/conversations/${activeConv.id}/messages`, {
          message: textToSend
        });
        // re-fetch
        const res = await api.get(`/conversations/${activeConv.id}/messages`);
        if (res.data.success) setMessages(res.data.messages || []);
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Messages & Client Collaboration
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Real-time Socket.IO chat with verified project contacts
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-3 h-[600px]">
        
        {/* Left Column: Conversations List */}
        <div className="border-r border-slate-200 dark:border-slate-700/60 flex flex-col h-full">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700/60">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Conversations ({conversations.length})
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/50">
            {loadingConvs ? (
              <div className="p-8 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
              </div>
            ) : conversations.length === 0 ? (
              <p className="p-8 text-center text-xs text-slate-400">
                No active conversations yet.
              </p>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setActiveConv(conv)}
                  className={`w-full p-4 text-left flex items-start gap-3 transition-colors ${
                    activeConv?.id === conv.id
                      ? 'bg-primary-50/70 dark:bg-primary-950/30'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                  }`}
                >
                  <img
                    src={conv.recipient?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                    alt={conv.recipient?.full_name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-primary-500/20 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-bold text-xs text-slate-900 dark:text-white truncate">
                        {conv.recipient?.full_name}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {conv.last_message_at ? new Date(conv.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                    </div>
                    {conv.project_title && (
                      <p className="text-[10px] text-primary-600 dark:text-primary-400 truncate">
                        {conv.project_title}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {conv.last_message || 'Start chatting...'}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Right 2 Columns: Chat Pane */}
        <div className="md:col-span-2 flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/30">
          
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={activeConv.recipient?.avatar_url || 'https://api.dicebear.com/7.x/initials/svg?seed=User'}
                    alt={activeConv.recipient?.full_name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white">
                      {activeConv.recipient?.full_name}
                    </h3>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Active Chat
                    </p>
                  </div>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {loadingMsgs ? (
                  <div className="p-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-primary-500 mx-auto" />
                  </div>
                ) : messages.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-12">
                    Send a message to introduce yourself and align on requirements.
                  </p>
                ) : (
                  messages.map((m) => {
                    const isMe = m.sender_id === user.id;
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                            isMe
                              ? 'bg-primary-600 text-white rounded-br-sm'
                              : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                          }`}
                        >
                          {m.message}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Box */}
              <form
                onSubmit={handleSendMessage}
                className="p-3 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-900 border-0 rounded-2xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2.5 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white disabled:opacity-40 transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
              Select a conversation to start messaging
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
