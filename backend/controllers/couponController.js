const Coupon = require('../models/Coupon');

/**
 * GET /api/coupons
 */
async function getCoupons(req, res) {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch coupons', error: error.message });
  }
}

/**
 * POST /api/coupons
 * Body: { code, discountType, discountValue }
 */
async function createCoupon(req, res) {
  try {
    const { code, discountType, discountValue } = req.body;
    if (!code || !discountValue) {
      return res.status(400).json({
        success: false,
        message: 'Coupon code and discount value are required.',
      });
    }

    const cleanCode = code.trim().toUpperCase();
    const existing = await Coupon.findOne({ code: cleanCode });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Coupon "${cleanCode}" already exists.`,
      });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      discountType: discountType === 'flat' ? 'flat' : 'percent',
      discountValue: Number(discountValue),
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: `Coupon ${coupon.code} created!`,
      data: coupon,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create coupon', error: error.message });
  }
}

/**
 * PATCH /api/coupons/:id
 * Toggle or set isActive
 */
async function toggleCoupon(req, res) {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found.' });
    }
    coupon.isActive = typeof req.body.isActive === 'boolean' ? req.body.isActive : !coupon.isActive;
    await coupon.save();
    res.json({ success: true, data: coupon });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update coupon', error: error.message });
  }
}

/**
 * DELETE /api/coupons/:id
 */
async function deleteCoupon(req, res) {
  try {
    const deleted = await Coupon.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Coupon not found.' });
    }
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete coupon', error: error.message });
  }
}

/**
 * POST /api/coupons/validate
 * Body: { code }
 */
async function validateCoupon(req, res) {
  try {
    const cleanCode = (req.body.code || '').trim().toUpperCase();
    if (!cleanCode) {
      return res.status(400).json({ success: false, message: 'Please enter a coupon code.' });
    }

    const coupon = await Coupon.findOne({ code: cleanCode, isActive: true });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code.' });
    }

    const label =
      coupon.discountType === 'percent'
        ? `${coupon.discountValue}% OFF`
        : `₹${coupon.discountValue} OFF`;

    res.json({
      success: true,
      data: {
        code: coupon.code,
        type: coupon.discountType,
        value: coupon.discountValue,
        label,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to validate coupon', error: error.message });
  }
}

module.exports = {
  getCoupons,
  createCoupon,
  toggleCoupon,
  deleteCoupon,
  validateCoupon,
};
