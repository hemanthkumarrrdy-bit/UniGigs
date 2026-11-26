const db = require('../config/db');

// Helper to format conversation with other user info
function enrichConversation(conv, currentUserId, store) {
  const members = store.conversation_members.filter(cm => cm.conversation_id === conv.id);
  const otherMember = members.find(m => m.user_id !== currentUserId) || members[0] || {};
  const otherUser = store.users.find(u => u.id === otherMember.user_id) || {};
  const project = store.projects.find(p => p.id === conv.project_id) || {};

  const myMemberInfo = members.find(m => m.user_id === currentUserId) || {};

  return {
    ...conv,
    recipient: {
      id: otherUser.id,
      full_name: otherUser.full_name || 'Project Contact',
      avatar_url: otherUser.avatar_url,
      role: otherUser.role
    },
    project_title: project.title,
    unread_count: myMemberInfo.unread_count || 0
  };
}

// 1. GET USER CONVERSATIONS
async function getConversations(req, res) {
  try {
    const store = db.getStore();
    const myMemberEntries = store.conversation_members.filter(cm => cm.user_id === req.user.id);
    const myConvIds = myMemberEntries.map(cm => cm.conversation_id);

    const convs = store.conversations
      .filter(c => myConvIds.includes(c.id))
      .sort((a, b) => new Date(b.last_message_at || 0) - new Date(a.last_message_at || 0))
      .map(c => enrichConversation(c, req.user.id, store));

    res.json({ success: true, conversations: convs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. START OR GET EXISTING CONVERSATION
async function getOrCreateConversation(req, res) {
  try {
    const { recipient_id, project_id } = req.body;
    if (!recipient_id) {
      return res.status(400).json({ success: false, message: 'recipient_id is required' });
    }

    const store = db.getStore();

    // Check if conversation already exists between both users
    const myConvIds = store.conversation_members
      .filter(cm => cm.user_id === req.user.id)
      .map(cm => cm.conversation_id);

    const existingConvMember = store.conversation_members.find(
      cm => cm.user_id === recipient_id && myConvIds.includes(cm.conversation_id)
    );

    if (existingConvMember) {
      const existingConv = store.conversations.find(c => c.id === existingConvMember.conversation_id);
      return res.json({
        success: true,
        conversation: enrichConversation(existingConv, req.user.id, store)
      });
    }

    // Create new conversation
    const convId = 'conv-' + Date.now();
    const newConv = {
      id: convId,
      project_id: project_id || null,
      last_message: 'Started new conversation',
      last_message_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    store.conversations.push(newConv);
    store.conversation_members.push(
      { id: 'cm-' + Date.now() + '-1', conversation_id: convId, user_id: req.user.id, unread_count: 0 },
      { id: 'cm-' + Date.now() + '-2', conversation_id: convId, user_id: recipient_id, unread_count: 0 }
    );

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      conversation: enrichConversation(newConv, req.user.id, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. GET MESSAGES FOR A CONVERSATION
async function getMessages(req, res) {
  try {
    const store = db.getStore();
    const convId = req.params.id;

    // Verify membership
    const isMember = store.conversation_members.some(
      cm => cm.conversation_id === convId && cm.user_id === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view messages in this conversation' });
    }

    const messages = store.messages
      .filter(m => m.conversation_id === convId)
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    // Reset unread count for current user
    const memberEntry = store.conversation_members.find(
      cm => cm.conversation_id === convId && cm.user_id === req.user.id
    );
    if (memberEntry) {
      memberEntry.unread_count = 0;
      db.saveLocalStore();
    }

    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. SEND MESSAGE
async function sendMessage(req, res) {
  try {
    const { message } = req.body;
    const convId = req.params.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message text cannot be empty' });
    }

    const store = db.getStore();
    const isMember = store.conversation_members.some(
      cm => cm.conversation_id === convId && cm.user_id === req.user.id
    );

    if (!isMember && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to send messages in this conversation' });
    }

    const msgId = 'msg-' + Date.now();
    const newMsg = {
      id: msgId,
      conversation_id: convId,
      sender_id: req.user.id,
      message: message.trim(),
      created_at: new Date().toISOString()
    };

    store.messages.push(newMsg);

    // Update conversation
    const conv = store.conversations.find(c => c.id === convId);
    if (conv) {
      conv.last_message = message.trim();
      conv.last_message_at = newMsg.created_at;
    }

    // Increment unread count for other members
    store.conversation_members
      .filter(cm => cm.conversation_id === convId && cm.user_id !== req.user.id)
      .forEach(cm => {
        cm.unread_count = (cm.unread_count || 0) + 1;
        // Add notification
        store.notifications.push({
          id: 'notif-' + Date.now(),
          user_id: cm.user_id,
          title: 'New Message',
          message: `${req.user.full_name}: ${message.trim().substring(0, 45)}...`,
          type: 'message',
          link: '/messages',
          is_read: false,
          created_at: new Date().toISOString()
        });
      });

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: newMsg
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getConversations,
  getOrCreateConversation,
  getMessages,
  sendMessage
};
