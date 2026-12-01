const db = require('../config/db');
const paymentService = require('../services/paymentService');

// 1. CREATE PAYMENT ORDER (Client)
async function createOrder(req, res) {
  try {
    const { contract_id, amount } = req.body;
    if (!contract_id || !amount) {
      return res.status(400).json({ success: false, message: 'contract_id and amount are required' });
    }

    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === contract_id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });
    if (contract.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to initiate payment for this contract.' });
    }

    const orderData = await paymentService.createOrder({
      amount: parseFloat(amount),
      receipt: `rcpt_${contract.id}`,
      notes: {
        contract_id: contract.id,
        client_id: req.user.id,
        project_title: contract.title
      }
    });

    res.json({
      success: true,
      order: orderData
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. VERIFY PAYMENT SIGNATURE & RECORD ESCROW PAYMENT
async function verifyPayment(req, res) {
  try {
    const { orderId, paymentId, signature, contract_id, amount } = req.body;

    const isValid = paymentService.verifyPaymentSignature({
      orderId,
      paymentId,
      signature
    });

    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature or verification failed.' });
    }

    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === contract_id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });
    if (contract.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to initiate payment for this contract.' });
    }

    const payAmount = parseFloat(amount || contract.agreed_budget);
    const feeBreakdown = paymentService.calculateFees(payAmount, 5);

    const paymentRecord = {
      id: 'pay-' + Date.now(),
      contract_id: contract.id,
      client_id: contract.client_id,
      freelancer_id: contract.freelancer_id,
      amount: feeBreakdown.totalAmount,
      platform_fee: feeBreakdown.platformFee,
      freelancer_amount: feeBreakdown.freelancerAmount,
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
      payment_method: 'card',
      status: 'Paid',
      created_at: new Date().toISOString()
    };

    store.payments.push(paymentRecord);
    contract.payment_status = 'Funded';

    // Record audit event
    store.payment_events.push({
      id: 'pe-' + Date.now(),
      payment_id: paymentRecord.id,
      event_type: 'payment.authorized_and_captured',
      payload: JSON.stringify({ orderId, paymentId }),
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Payment successfully captured and held in project contract escrow!',
      payment: paymentRecord
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. INSTANT DEMO SIMULATION PAYMENT
async function simulateDemoPayment(req, res) {
  try {
    const { contract_id } = req.body;
    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === contract_id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });
    if (contract.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to initiate payment for this contract.' });
    }

    const payAmount = parseFloat(contract.agreed_budget);
    const feeBreakdown = paymentService.calculateFees(payAmount, 5);

    const paymentRecord = {
      id: 'pay-' + Date.now(),
      contract_id: contract.id,
      client_id: contract.client_id,
      freelancer_id: contract.freelancer_id,
      amount: feeBreakdown.totalAmount,
      platform_fee: feeBreakdown.platformFee,
      freelancer_amount: feeBreakdown.freelancerAmount,
      razorpay_order_id: 'order_test_sim_' + Date.now(),
      razorpay_payment_id: 'pay_test_sim_' + Date.now(),
      razorpay_signature: 'sig_test_verified_sim',
      payment_method: 'razorpay_test_simulation',
      status: 'Paid',
      created_at: new Date().toISOString()
    };

    store.payments.push(paymentRecord);
    contract.payment_status = 'Funded';

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Test payment simulated successfully in Razorpay Test Mode!',
      payment: paymentRecord
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. GET PAYMENT HISTORY (Client spending or Freelancer earnings)
async function getPaymentHistory(req, res) {
  try {
    const store = db.getStore();
    let payments = [];

    if (req.user.role === 'freelancer') {
      payments = store.payments.filter(p => p.freelancer_id === req.user.id);
    } else if (req.user.role === 'client') {
      payments = store.payments.filter(p => p.client_id === req.user.id);
    } else {
      payments = [...store.payments];
    }

    payments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    // Enrich with contract and party details
    const enriched = payments.map(p => {
      const contract = store.contracts.find(c => c.id === p.contract_id) || {};
      const client = store.users.find(u => u.id === p.client_id) || {};
      const freelancer = store.users.find(u => u.id === p.freelancer_id) || {};
      return {
        ...p,
        project_title: contract.title || 'Freelance Contract',
        client_name: client.full_name || 'Client',
        freelancer_name: freelancer.full_name || 'Freelancer'
      };
    });

    res.json({ success: true, payments: enriched });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 5. GET PAYMENT STATS
async function getPaymentStats(req, res) {
  try {
    const store = db.getStore();
    let stats = {};

    if (req.user.role === 'freelancer') {
      const myPayments = store.payments.filter(p => p.freelancer_id === req.user.id);
      const totalEarned = myPayments.reduce((sum, p) => sum + parseFloat(p.freelancer_amount || p.amount), 0);
      const activeContracts = store.contracts.filter(c => c.freelancer_id === req.user.id && c.status === 'In Progress');
      const inEscrow = activeContracts.reduce((sum, c) => sum + parseFloat(c.agreed_budget * 0.95), 0);

      stats = {
        totalEarned: parseFloat(totalEarned.toFixed(2)),
        inEscrow: parseFloat(inEscrow.toFixed(2)),
        completedPaymentsCount: myPayments.length,
        availableForPayout: parseFloat(totalEarned.toFixed(2))
      };
    } else {
      const myPayments = store.payments.filter(p => p.client_id === req.user.id);
      const totalSpent = myPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
      const activeContracts = store.contracts.filter(c => c.client_id === req.user.id && c.status === 'In Progress');
      const activeInEscrow = activeContracts.reduce((sum, c) => sum + parseFloat(c.agreed_budget), 0);

      stats = {
        totalSpent: parseFloat(totalSpent.toFixed(2)),
        activeInEscrow: parseFloat(activeInEscrow.toFixed(2)),
        invoicesCount: myPayments.length
      };
    }

    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  simulateDemoPayment,
  getPaymentHistory,
  getPaymentStats
};
