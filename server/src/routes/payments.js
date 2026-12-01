const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { protect, authorize } = require('../middleware/auth');

router.post('/create-order', protect, authorize('client', 'admin'), paymentsController.createOrder);
router.post('/verify', protect, authorize('client', 'admin'), paymentsController.verifyPayment);
router.post('/simulate-demo-pay', protect, authorize('client', 'admin'), paymentsController.simulateDemoPayment);
router.get('/history', protect, paymentsController.getPaymentHistory);
router.get('/stats', protect, paymentsController.getPaymentStats);

module.exports = router;
