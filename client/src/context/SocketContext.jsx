import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { useAuth } from './AuthContext';
import insforge from '../lib/insforge';

const SocketContext = createContext();

export function SocketProvider({ children }) {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  useEffect(() => {
    if (authLoading || !isAuthenticated || !user?.id) {
      if (insforge.realtime.isConnected) {
        insforge.realtime.disconnect();
      }
      setConnected(false);
      return;
    }

    let active = true;
    const userChannel = `user:${user.id}`;

    const handleNewNotification = (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadNotifCount((prev) => prev + 1);
    };

    const handlePresenceJoin = ({ member }) => {
      if (member?.presenceId) {
        setOnlineUsers((prev) => (prev.includes(member.presenceId) ? prev : [...prev, member.presenceId]));
      }
    };

    const handlePresenceLeave = ({ member }) => {
      if (member?.presenceId) {
        setOnlineUsers((prev) => prev.filter((id) => id !== member.presenceId));
      }
    };

    async function setupRealtime() {
      try {
        await insforge.realtime.connect();
        if (!active) return;
        setConnected(true);

        const res = await insforge.realtime.subscribe(userChannel);
        if (res?.ok && res.presence?.members) {
          setOnlineUsers(res.presence.members.map((m) => m.presenceId));
        }

        insforge.realtime.on('new_notification', handleNewNotification);
        insforge.realtime.on('presence:join', handlePresenceJoin);
        insforge.realtime.on('presence:leave', handlePresenceLeave);
      } catch (err) {
        console.warn('InsForge Realtime connection note:', err?.message);
      }
    }

    setupRealtime();

    return () => {
      active = false;
      insforge.realtime.off('new_notification', handleNewNotification);
      insforge.realtime.off('presence:join', handlePresenceJoin);
      insforge.realtime.off('presence:leave', handlePresenceLeave);
      insforge.realtime.unsubscribe(userChannel);
    };
  }, [authLoading, isAuthenticated, user?.id]);

  // Compatibility adapter so chat pages work directly with InsForge Realtime + Postgres triggers
  const socketAdapter = useMemo(() => {
    if (!connected) return null;

    return {
      emit: async (event, payload) => {
        if (event === 'join_conversation' && payload) {
          await insforge.realtime.subscribe(`chat:${payload}`).catch(() => {});
        } else if (event === 'leave_conversation' && payload) {
          insforge.realtime.unsubscribe(`chat:${payload}`);
        } else if (event === 'send_message' && payload) {
          const { conversationId, senderId, text, recipientId } = payload;
          if (!conversationId || !senderId || !text) return;

          const { error: msgErr } = await insforge.database.from('messages').insert([{
            conversation_id: conversationId,
            sender_id: senderId,
            message: text
          }]);
          if (msgErr) throw new Error(msgErr.message || 'Failed to send message');

          if (recipientId) {
            await insforge.database.from('notifications').insert([{
              user_id: recipientId,
              title: 'New Message',
              message: text.substring(0, 80),
              type: 'message',
              link: '/freelancer/messages'
            }]);
          }
        }
      },
      on: (event, handler) => {
        insforge.realtime.on(event, handler);
      },
      off: (event, handler) => {
        insforge.realtime.off(event, handler);
      }
    };
  }, [connected]);

  return (
    <SocketContext.Provider
      value={{
        socket: socketAdapter,
        onlineUsers,
        notifications,
        setNotifications,
        unreadNotifCount,
        setUnreadNotifCount
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
