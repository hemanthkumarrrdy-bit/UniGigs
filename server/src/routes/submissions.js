const express = require('express');
const router = express.Router();
const submissionsController = require('../controllers/submissionsController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/', protect, authorize('freelancer'), upload.single('deliverable_file'), submissionsController.submitWork);
router.patch('/:id/approve', protect, authorize('client', 'admin'), submissionsController.approveSubmission);
router.patch('/:id/revision', protect, authorize('client', 'admin'), submissionsController.requestRevision);

module.exports = router;
