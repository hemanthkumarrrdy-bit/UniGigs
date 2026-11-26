const db = require('../config/db');

// 1. CREATE REVIEW
async function createReview(req, res) {
  try {
    const { contract_id, reviewee_id, rating, comment } = req.body;

    if (!contract_id || !reviewee_id || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'All review fields are required.' });
    }

    const ratingNum = parseInt(rating);
    if (ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5 stars.' });
    }

    const store = db.getStore();
    const contract = store.contracts.find(c => c.id === contract_id);
    if (!contract) return res.status(404).json({ success: false, message: 'Contract not found' });

    // Check if user is part of the contract
    if (contract.client_id !== req.user.id && contract.freelancer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only participants of this contract can leave a review' });
    }

    // Prevent duplicate reviews
    const existing = store.reviews.find(
      r => r.contract_id === contract_id && r.reviewer_id === req.user.id
    );
    if (existing) {
      return res.status(409).json({ success: false, message: 'You have already submitted a review for this contract.' });
    }

    const role_type = req.user.role === 'client' ? 'freelancer' : 'client'; // role of the reviewee

    const newReview = {
      id: 'rev-' + Date.now(),
      contract_id,
      reviewer_id: req.user.id,
      reviewee_id,
      rating: ratingNum,
      comment,
      role_type,
      created_at: new Date().toISOString()
    };

    store.reviews.push(newReview);

    // Recalculate average rating of the reviewee
    const allReviewsForUser = store.reviews.filter(r => r.reviewee_id === reviewee_id);
    const avg = allReviewsForUser.reduce((sum, r) => sum + r.rating, 0) / allReviewsForUser.length;
    const roundedAvg = parseFloat(avg.toFixed(2));

    if (role_type === 'freelancer') {
      const fProfile = store.freelancer_profiles.find(fp => fp.user_id === reviewee_id);
      if (fProfile) {
        fProfile.average_rating = roundedAvg;
        fProfile.total_reviews_count = allReviewsForUser.length;
      }
    } else {
      const cProfile = store.client_profiles.find(cp => cp.user_id === reviewee_id);
      if (cProfile) {
        cProfile.average_rating = roundedAvg;
      }
    }

    // Add notification to reviewee
    store.notifications.push({
      id: 'notif-' + Date.now(),
      user_id: reviewee_id,
      title: 'New Review Received ⭐',
      message: `${req.user.full_name} left you a ${ratingNum}-star review: "${comment.substring(0, 40)}..."`,
      type: 'review',
      link: role_type === 'freelancer' ? '/freelancer/reviews' : '/client/reviews',
      is_read: false,
      created_at: new Date().toISOString()
    });

    db.saveLocalStore();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully!',
      review: newReview
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

// 2. GET REVIEWS FOR A USER
async function getUserReviews(req, res) {
  try {
    const store = db.getStore();
    const userId = req.params.userId || req.user.id;

    const reviews = store.reviews
      .filter(r => r.reviewee_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(r => {
        const reviewer = store.users.find(u => u.id === r.reviewer_id) || {};
        const contract = store.contracts.find(c => c.id === r.contract_id) || {};
        return {
          ...r,
          reviewer_name: reviewer.full_name || 'Verified User',
          reviewer_avatar: reviewer.avatar_url,
          project_title: contract.title || 'Completed Project'
        };
      });

    const averageRating = reviews.length
      ? parseFloat((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(2))
      : 5.0;

    res.json({
      success: true,
      total: reviews.length,
      averageRating,
      reviews
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = {
  createReview,
  getUserReviews
};
