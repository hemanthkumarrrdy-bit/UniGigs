const express = require('express');
const router = express.Router();
const freelancersController = require('../controllers/freelancersController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', freelancersController.getFreelancers);
router.get('/top-rated', freelancersController.getTopRatedFreelancers);
router.get('/:id', freelancersController.getFreelancerById);
router.put('/profile', protect, authorize('freelancer'), freelancersController.updateProfile);
router.post('/avatar', protect, upload.single('avatar'), freelancersController.uploadAvatar);
router.post('/resume', protect, authorize('freelancer'), upload.single('resume'), freelancersController.uploadResume);

module.exports = router;
