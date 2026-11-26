const db = require('../config/db');

// Helper to format contract with full client, freelancer, milestones, and submissions
function enrichContract(contract, store) {
  const clientUser = store.users.find(u => u.id === contract.client_id) || {};
  const clientProfile = store.client_profiles.find(cp => cp.user_id === contract.client_id) || {};
  const freelancerUser = store.users.find(u => u.id === contract.freelancer_id) || {};
  const freelancerProfile = store.freelancer_profiles.find(fp => fp.user_id === contract.freelancer_id) || {};
  const project = store.projects.find(p => p.id === contract.project_id) || {};

  const milestones = store.milestones.filter(m => m.contract_id === contract.id);
  const submissions = store.submissions.filter(s => s.contract_id === contract.id);
  const payments = store.payments.filter(p => p.contract_id === contract.id);
  const reviews = store.reviews.filter(r => r.contract_id === contract.id);

  return {
    ...contract,
    project: {
      id: project.id,
      title: project.title,
      description: project.description
    },
    client: {
      id: clientUser.id,
      full_name: clientUser.full_name,
      avatar_url: clientUser.avatar_url,
      company_name: clientProfile.company_name || clientUser.full_name,
      email: clientUser.email
    },
    freelancer: {
      id: freelancerUser.id,
      full_name: freelancerUser.full_name,
      avatar_url: freelancerUser.avatar_url,
      headline: freelancerProfile.headline,
      email: freelancerUser.email
    },
    milestones,
    submissions,
    payments,
    reviews
  };
}

// 1. GET ALL CONTRACTS FOR USER (Freelancer or Client)
async function getMyContracts(req, res) {
  try {
    const store = db.getStore();
    let contracts = store.contracts.filter(c => 
      c.client_id === req.user.id || c.freelancer_id === req.user.id
    );

    if (req.user.role === 'admin') {
      contracts = [...store.contracts];
    }

    contracts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({
      success: true,
      contracts: contracts.map(c => enrichContract(c, store))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET CONTRACT BY ID
async function getContractById(req, res) {
  try {
    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === req.params.id);

    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });

    // Authorization
    if (contract.client_id !== req.user.id && contract.freelancer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to access this contract' });
    }

    res.json({
      success: true,
      contract: enrichContract(contract, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 3. ADD MILESTONE TO CONTRACT (Client)
async function addMilestone(req, res) {
  try {
    const { title, description, amount, due_date } = req.body;
    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === req.params.id);

    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });
    if (contract.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only project owner can add milestones' });
    }

    const milestoneId = 'mls-' + Date.now();
    const newMilestone = {
      id: milestoneId,
      contract_id: contract.id,
      title,
      description: description || '',
      amount: parseFloat(amount),
      due_date: due_date || contract.deadline,
      status: 'Pending',
      created_at: new Date().toISOString()
    };

    store.milestones.push(newMilestone);
    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Milestone added successfully',
      milestone: newMilestone
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 4. COMPLETE CONTRACT & RELEASE PAYMENT
async function completeContract(req, res) {
  try {
    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === req.params.id);

    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });
    if (contract.client_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only client can mark project as completed' });
    }

    contract.status = 'Completed';
    contract.payment_status = 'Released';
    contract.updated_at = new Date().toISOString();

    // Mark project as Completed
    const project = store.projects.find(p => p.id === contract.project_id);
    if (project) project.status = 'Completed';

    // Mark all milestones as Approved
    store.milestones
      .filter(m => m.contract_id === contract.id)
      .forEach(m => m.status = 'Approved');

    // Credit freelancer total earnings and increment completed count
    const freelancerProfile = store.freelancer_profiles.find(fp => fp.user_id === contract.freelancer_id);
    if (freelancerProfile) {
      freelancerProfile.completed_projects_count = (freelancerProfile.completed_projects_count || 0) + 1;
      freelancerProfile.total_earnings = (parseFloat(freelancerProfile.total_earnings) || 0) + parseFloat(contract.agreed_budget);
    }

    // Update client total spent
    const clientProfile = store.client_profiles.find(cp => cp.user_id === contract.client_id);
    if (clientProfile) {
      clientProfile.total_spent = (parseFloat(clientProfile.total_spent) || 0) + parseFloat(contract.agreed_budget);
    }

    // Add payment record if not present
    let payment = store.payments.find(p => p.contract_id === contract.id);
    if (!payment) {
      payment = {
        id: 'pay-' + Date.now(),
        contract_id: contract.id,
        client_id: contract.client_id,
        freelancer_id: contract.freelancer_id,
        amount: contract.agreed_budget,
        platform_fee: parseFloat((contract.agreed_budget * 0.05).toFixed(2)),
        freelancer_amount: parseFloat((contract.agreed_budget * 0.95).toFixed(2)),
        razorpay_order_id: 'order_test_' + Date.now(),
        razorpay_payment_id: 'pay_test_' + Date.now(),
        razorpay_signature: 'sig_test_verified',
        payment_method: 'card',
        status: 'Paid',
        created_at: new Date().toISOString()
      };
      store.payments.push(payment);
    }

    // Notify freelancer
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: contract.freelancer_id,
      title: 'Contract Completed & Payment Released! 💰',
      message: `The client has approved all work for "${contract.title}". Earnings of $${(contract.agreed_budget * 0.95).toFixed(2)} have been credited to your account!`,
      type: 'payment',
      link: `/freelancer/earnings`,
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.json({
      success: true,
      message: 'Contract successfully marked as Completed and payment released to freelancer!',
      contract: enrichContract(contract, store)
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  getMyContracts,
  getContractById,
  addMilestone,
  completeContract
};
