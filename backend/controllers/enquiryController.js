const Enquiry = require('../models/Enquiry');

/**
 * POST /api/enquiries
 */
async function createEnquiry(req, res) {
  try {
    const { name, email, phone, courseInterest, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and message are required.',
      });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      email: email.trim(),
      phone: (phone || '').trim(),
      courseInterest: (courseInterest || 'General Enquiry').trim(),
      message: message.trim(),
    });

    res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully! We will contact you soon.',
      data: enquiry,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit enquiry', error: error.message });
  }
}

/**
 * GET /api/enquiries
 */
async function getEnquiries(req, res) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 });
    res.json({ success: true, count: enquiries.length, data: enquiries });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch enquiries', error: error.message });
  }
}

/**
 * PATCH /api/enquiries/:id/status
 * Body: { status: 'pending' | 'success' }
 */
async function updateEnquiryStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['pending', 'success'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Use pending or success.' });
    }

    const updated = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    res.json({ success: true, message: `Enquiry marked as ${status}.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update enquiry status', error: error.message });
  }
}

module.exports = { createEnquiry, getEnquiries, updateEnquiryStatus };
