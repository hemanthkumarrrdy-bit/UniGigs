const express = require('express');
const router = express.Router();
const messagesController = require('../controllers/messagesController');
const { protect } = require('../middleware/auth');

router.get('/conversations', protect, messagesController.getConversations);
router.post('/conversations', protect, messagesController.getOrCreateConversation);
router.get('/conversations/:id/messages', protect, messagesController.getMessages);
router.post('/conversations/:id/messages', protect, messagesController.sendMessage);

module.exports = router;
