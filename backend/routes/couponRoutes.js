const express = require('express');
const {
  getCoupons,
  createCoupon,
  toggleCoupon,
  deleteCoupon,
  validateCoupon,
} = require('../controllers/couponController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', requireAdminAuth, getCoupons);
router.post('/', requireAdminAuth, createCoupon);
router.post('/validate', validateCoupon);
router.patch('/:id', requireAdminAuth, toggleCoupon);
router.delete('/:id', requireAdminAuth, deleteCoupon);

module.exports = router;
