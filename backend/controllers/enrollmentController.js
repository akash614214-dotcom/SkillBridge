const Enrollment = require('../models/Enrollment');

/**
 * POST /api/enrollments
 * Saves 3-step enrollment with QR payment transaction ID for manual 24-hour verification.
 */
async function createEnrollment(req, res) {
  try {
    const {
      courseId,
      courseSlug,
      courseTitle,
      studentName,
      gender,
      studentPhone,
      studentEmail,
      city,
      collegeName,
      degree,
      currentYear,
      originalAmount,
      couponCode,
      discountAmount,
      amount,
      paymentStatus,
      transactionId,
    } = req.body;

    if (
      !courseTitle ||
      !studentName ||
      !gender ||
      !studentPhone ||
      !studentEmail ||
      !collegeName ||
      !degree ||
      !currentYear ||
      amount === undefined ||
      !paymentStatus ||
      !transactionId
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please fill in all required personal, educational, and payment details.',
      });
    }

    const enrollment = await Enrollment.create({
      courseId: courseId || undefined,
      courseSlug: courseSlug || '',
      courseTitle: courseTitle.trim(),
      studentName: studentName.trim(),
      gender: gender.trim(),
      studentPhone: studentPhone.trim(),
      studentEmail: studentEmail.trim(),
      city: (city || '').trim(),
      collegeName: collegeName.trim(),
      degree: degree.trim(),
      currentYear: currentYear.trim(),
      originalAmount: Number(originalAmount ?? amount),
      couponCode: (couponCode || '').trim().toUpperCase(),
      discountAmount: Number(discountAmount || 0),
      amount: Number(amount),
      paymentStatus,
      transactionId: transactionId.trim(),
      verificationStatus: 'under_verification',
    });

    res.status(201).json({
      success: true,
      message: 'Your payment is in under verification. SkillBridge team verify your payment in 24 hours.',
      data: enrollment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit enrollment',
      error: error.message,
    });
  }
}

/**
 * GET /api/enrollments
 */
async function getEnrollments(req, res) {
  try {
    const enrollments = await Enrollment.find().sort({ createdAt: -1 });
    res.json({ success: true, count: enrollments.length, data: enrollments });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch enrollments',
      error: error.message,
    });
  }
}

/**
 * PATCH /api/enrollments/:id/verify
 * Body: { verificationStatus: 'verified' | 'rejected' | 'under_verification' }
 */
async function updateEnrollmentVerification(req, res) {
  try {
    const { id } = req.params;
    const { verificationStatus } = req.body;

    if (!['under_verification', 'verified', 'rejected'].includes(verificationStatus)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification status.',
      });
    }

    const updated = await Enrollment.findByIdAndUpdate(
      id,
      { verificationStatus },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Enrollment not found.',
      });
    }

    res.json({
      success: true,
      message: `Enrollment marked as ${verificationStatus}.`,
      data: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update verification status',
      error: error.message,
    });
  }
}

module.exports = { createEnrollment, getEnrollments, updateEnrollmentVerification };
