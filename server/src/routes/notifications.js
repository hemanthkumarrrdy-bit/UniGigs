const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const { protect } = require('../middleware/auth');

router.get('/', protect, notificationsController.getNotifications);
router.patch('/:id/read', protect, notificationsController.markAsRead);
router.patch('/read-all', protect, notificationsController.markAllAsRead);

module.exports = router;
