const Callback = require('../models/Callback');

/**
 * POST /api/callbacks
 * Body: { name, mobileNo, courseId, courseSlug, courseTitle }
 */
async function createCallback(req, res) {
  try {
    const { name, mobileNo, courseId, courseSlug, courseTitle } = req.body;

    if (!name || !mobileNo || !courseTitle) {
      return res.status(400).json({
        success: false,
        message: 'Name, mobile number, and course title are required.',
      });
    }

    const callback = await Callback.create({
      courseId: courseId || undefined,
      courseSlug: courseSlug || '',
      courseTitle: courseTitle.trim(),
      name: name.trim(),
      mobileNo: mobileNo.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Callback request saved! Our team will reach out shortly.',
      data: callback,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to save callback request',
      error: error.message,
    });
  }
}

/**
 * GET /api/callbacks
 */
async function getCallbacks(req, res) {
  try {
    const callbacks = await Callback.find().sort({ createdAt: -1 });
    res.json({ success: true, count: callbacks.length, data: callbacks });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch callback requests',
      error: error.message,
    });
  }
}

/**
 * PATCH /api/callbacks/:id/status
 * Body: { status: 'pending' | 'success' }
 */
async function updateCallbackStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['pending', 'success'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Use pending or success.' });
    }

    const updated = await Callback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Callback request not found.' });
    }
    res.json({ success: true, message: `Callback marked as ${status}.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update callback status', error: error.message });
  }
}

module.exports = { createCallback, getCallbacks, updateCallbackStatus };
