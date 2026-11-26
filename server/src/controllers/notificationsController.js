const db = require('../config/db');

// 1. GET USER NOTIFICATIONS
async function getNotifications(req, res) {
  try {
    const store = db.getStore();
    const notifs = store.notifications
      .filter(n => n.user_id === req.user.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const unreadCount = notifs.filter(n => !n.is_read).length;

    res.json({
      success: true,
      unreadCount,
      notifications: notifs
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. MARK SINGLE NOTIFICATION AS READ
async function markAsRead(req, res) {
  try {
    const store = db.getStore();
    const notif = store.notifications.find(n => n.id === req.params.id && n.user_id === req.user.id);
    if (!notif) return res.status(404).json({ success: false, message: 'Notification not found' });

    notif.is_read = true;
    db.saveLocalStore();

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. MARK ALL AS READ
async function markAllAsRead(req, res) {
  try {
    const store = db.getStore();
    store.notifications
      .filter(n => n.user_id === req.user.id)
      .forEach(n => n.is_read = true);

    db.saveLocalStore();

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
