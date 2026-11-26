const express = require('express');
const router = express.Router();
const { getCategories, getSkills } = require('../controllers/categoriesSkillsController');

router.get('/categories', getCategories);
router.get('/skills', getSkills);

module.exports = router;
