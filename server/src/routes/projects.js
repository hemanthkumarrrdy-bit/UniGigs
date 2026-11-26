const express = require('express');
const router = express.Router();
const projectsController = require('../controllers/projectsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', projectsController.getProjects);
router.get('/featured', projectsController.getFeaturedProjects);
router.get('/my-projects', protect, authorize('client', 'admin'), projectsController.getMyProjects);
router.get('/:id', projectsController.getProjectById);
router.post('/', protect, authorize('client', 'admin'), projectsController.createProject);
router.put('/:id', protect, authorize('client', 'admin'), projectsController.updateProject);
router.delete('/:id', protect, authorize('client', 'admin'), projectsController.deleteProject);

module.exports = router;
