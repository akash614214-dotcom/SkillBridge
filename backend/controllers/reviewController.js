const Review = require('../models/Review');

/**
 * GET /api/reviews
 * Public: only verified reviews (plus legacy reviews without status).
 * Admin (?all=true): all reviews including under_verification.
 */
async function getReviews(req, res) {
  try {
    const filter = {};
    if (req.query.courseId) {
      filter.courseId = req.query.courseId;
    }
    if (req.query.all !== 'true') {
      filter.$or = [{ status: 'verified' }, { status: { $exists: false } }];
    }
    const reviews = await Review.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch reviews', error: error.message });
  }
}

/**
 * POST /api/reviews
 */
async function createReview(req, res) {
  try {
    const { courseId, courseTitle, studentName, studentRole, rating, comment, status } = req.body;

    if (!studentName || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: 'Student name, rating, and review comment are required.',
      });
    }

    const review = await Review.create({
      courseId: courseId || undefined,
      courseTitle: courseTitle || 'Skillbridge Program',
      studentName: studentName.trim(),
      studentRole: (studentRole || 'Learner').trim(),
      rating: Number(rating),
      comment: comment.trim(),
      status: status === 'verified' ? 'verified' : 'under_verification',
    });

    res.status(201).json({
      success: true,
      message:
        review.status === 'verified'
          ? 'Review published successfully!'
          : 'Your review is under verification.',
      data: review,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit review', error: error.message });
  }
}

/**
 * PATCH /api/reviews/:id/status
 * Body: { status: 'under_verification' | 'verified' }
 */
async function updateReviewStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['under_verification', 'verified'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Use under_verification or verified.',
      });
    }

    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    res.json({ success: true, message: `Review marked as ${status}.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update review status', error: error.message });
  }
}

/**
 * PUT /api/reviews/:id
 */
async function updateReview(req, res) {
  try {
    const { courseTitle, studentName, studentRole, rating, comment } = req.body;
    const updates = {};
    if (courseTitle !== undefined) updates.courseTitle = courseTitle.trim();
    if (studentName !== undefined) updates.studentName = studentName.trim();
    if (studentRole !== undefined) updates.studentRole = studentRole.trim();
    if (rating !== undefined) updates.rating = Number(rating);
    if (comment !== undefined) updates.comment = comment.trim();

    const updated = await Review.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    res.json({ success: true, message: 'Review updated!', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update review', error: error.message });
  }
}

/**
 * DELETE /api/reviews/:id
 */
async function deleteReview(req, res) {
  try {
    const deleted = await Review.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Review not found.' });
    }
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete review', error: error.message });
  }
}

module.exports = { getReviews, createReview, updateReview, updateReviewStatus, deleteReview };
