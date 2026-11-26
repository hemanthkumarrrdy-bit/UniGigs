const express = require('express');
const router = express.Router();
const portfolioController = require('../controllers/portfolioController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/my', protect, authorize('freelancer'), portfolioController.getMyPortfolio);
router.post('/', protect, authorize('freelancer'), upload.single('portfolio_image'), portfolioController.addPortfolioItem);
router.put('/:id', protect, authorize('freelancer'), upload.single('portfolio_image'), portfolioController.updatePortfolioItem);
router.delete('/:id', protect, authorize('freelancer'), portfolioController.deletePortfolioItem);

module.exports = router;
