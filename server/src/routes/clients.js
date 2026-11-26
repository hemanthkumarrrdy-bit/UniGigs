const express = require('express');
const router = express.Router();
const clientsController = require('../controllers/clientsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/:id', clientsController.getClientById);
router.put('/profile', protect, authorize('client'), clientsController.updateClientProfile);

module.exports = router;
