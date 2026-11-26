const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { protect } = require('../middleware/auth');

router.post('/create-order', protect, paymentsController.createOrder);
router.post('/verify', protect, paymentsController.verifyPayment);
router.post('/simulate-demo-pay', protect, paymentsController.simulateDemoPayment);
router.get('/history', protect, paymentsController.getPaymentHistory);
router.get('/stats', protect, paymentsController.getPaymentStats);

module.exports = router;
