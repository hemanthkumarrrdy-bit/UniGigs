const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/auth');

router.get('/recommend-gigs', protect, authorize('freelancer'), aiController.recommendGigs);
router.post('/recommend-freelancers', protect, authorize('client', 'admin'), aiController.recommendFreelancers);
router.post('/generate-proposal', protect, authorize('freelancer'), aiController.generateProposal);
router.post('/generate-project-desc', protect, authorize('client', 'admin'), aiController.generateProjectDesc);
router.get('/improve-resume', protect, authorize('freelancer'), aiController.improveResume);
router.get('/profile-improvements', protect, authorize('freelancer'), aiController.getProfileImprovements);

module.exports = router;
