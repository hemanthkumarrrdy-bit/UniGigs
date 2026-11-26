const express = require('express');
const router = express.Router();
const contractsController = require('../controllers/contractsController');
const { protect } = require('../middleware/auth');

router.get('/', protect, contractsController.getMyContracts);
router.get('/:id', protect, contractsController.getContractById);
router.post('/:id/milestones', protect, contractsController.addMilestone);
router.patch('/:id/complete', protect, contractsController.completeContract);

module.exports = router;
