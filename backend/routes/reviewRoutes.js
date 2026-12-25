const express = require('express');
const {
  getReviews,
  createReview,
  updateReview,
  updateReviewStatus,
  deleteReview,
} = require('../controllers/reviewController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', (req, res, next) => (req.query.all === 'true' ? requireAdminAuth(req, res, next) : next()), getReviews);
router.post('/', createReview);
router.put('/:id', requireAdminAuth, updateReview);
router.patch('/:id/status', requireAdminAuth, updateReviewStatus);
router.delete('/:id', requireAdminAuth, deleteReview);

module.exports = router;
