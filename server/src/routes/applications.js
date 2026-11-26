const express = require('express');
const router = express.Router();
const applicationsController = require('../controllers/applicationsController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('freelancer'), applicationsController.applyForProject);
router.get('/my-applications', protect, authorize('freelancer'), applicationsController.getMyApplications);
router.get('/client-applications', protect, authorize('client', 'admin'), applicationsController.getClientApplications);
router.get('/project/:projectId', protect, authorize('client', 'admin'), applicationsController.getProjectApplications);
router.patch('/:id/status', protect, applicationsController.updateApplicationStatus);

module.exports = router;
