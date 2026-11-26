const db = require('../config/db');

function setupSocketIO(io) {
  // Store connected user sockets: userId -> Set of socketIds
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    // 1. User joins their personal room and registers their presence
    socket.on('join_user', (userId) => {
      if (!userId) return;
      socket.userId = userId;
      socket.join(`user_${userId}`);

      if (!connectedUsers.has(userId)) {
        connectedUsers.set(userId, new Set());
      }
      connectedUsers.get(userId).add(socket.id);

      // Broadcast online status
      io.emit('user_status_change', {
        userId,
        status: 'online',
        activeUsers: Array.from(connectedUsers.keys())
      });
    });

    // 2. Join a specific conversation room
    socket.on('join_conversation', (conversationId) => {
      if (!conversationId) return;
      socket.join(`conv_${conversationId}`);
    });

    // 3. Leave conversation room
    socket.on('leave_conversation', (conversationId) => {
      if (!conversationId) return;
      socket.leave(`conv_${conversationId}`);
    });

    // 4. Send Message via socket
    socket.on('send_message', async (data) => {
      const { conversationId, senderId, text, recipientId } = data;
      if (!conversationId || !senderId || !text) return;

      const store = db.getStore();
      const newMsg = {
        id: 'msg-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        conversation_id: conversationId,
        sender_id: senderId,
        message: text,
        created_at: new Date().toISOString()
      };

      store.messages.push(newMsg);

      // Update conversation last_message
      const conv = store.conversations.find(c => c.id === conversationId);
      if (conv) {
        conv.last_message = text;
        conv.last_message_at = newMsg.created_at;
      }

      db.saveLocalStore();

      // Emit to conversation room
      io.to(`conv_${conversationId}`).emit('new_message', newMsg);

      // Send notification to recipient
      if (recipientId) {
        const sender = store.users.find(u => u.id === senderId);
        const notif = {
          id: 'notif-' + Date.now(),
          user_id: recipientId,
          title: 'New Message',
          message: `${sender ? sender.full_name : 'Someone'}: ${text.substring(0, 50)}...`,
          type: 'message',
          link: `/messages`,
          is_read: false,
          created_at: new Date().toISOString()
        };
        store.notifications.push(notif);
        db.saveLocalStore();

        io.to(`user_${recipientId}`).emit('new_notification', notif);
      }
    });

    // 5. Typing indicator
    socket.on('typing', ({ conversationId, userId, isTyping }) => {
      socket.to(`conv_${conversationId}`).emit('user_typing', {
        conversationId,
        userId,
        isTyping
      });
    });

    // 6. Handle Disconnect
    socket.on('disconnect', () => {
      if (socket.userId && connectedUsers.has(socket.userId)) {
        const userSockets = connectedUsers.get(socket.userId);
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          connectedUsers.delete(socket.userId);
          io.emit('user_status_change', {
            userId: socket.userId,
            status: 'offline',
            activeUsers: Array.from(connectedUsers.keys())
          });
        }
      }
    });
  });
}

module.exports = { setupSocketIO };
