const express = require('express');
const router = express.Router();
const reviewsController = require('../controllers/reviewsController');
const { protect } = require('../middleware/auth');

router.post('/', protect, reviewsController.createReview);
router.get('/user/:userId', reviewsController.getUserReviews);
router.get('/my-reviews', protect, reviewsController.getUserReviews);

module.exports = router;
