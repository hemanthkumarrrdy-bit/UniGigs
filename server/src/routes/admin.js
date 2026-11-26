const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes strictly require admin role
router.use(protect, authorize('admin'));

router.get('/stats', adminController.getAdminStats);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/status', adminController.updateUserStatus);
router.patch('/users/:id/verify', adminController.toggleUserVerification);
router.get('/projects', adminController.getAdminProjects);
router.delete('/projects/:id', adminController.deleteAdminProject);
router.get('/disputes', adminController.getDisputes);
router.patch('/disputes/:id/resolve', adminController.resolveDispute);
router.get('/transactions', adminController.getTransactions);
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSetting);
router.post('/clear-data', adminController.clearPlatformData);

module.exports = router;
