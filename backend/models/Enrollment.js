const mongoose = require('mongoose');

const enrollmentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: false,
    },
    courseSlug: { type: String, default: '' },
    courseTitle: { type: String, required: true, trim: true },

    // Step 1: Personal Details
    studentName: { type: String, required: true, trim: true },
    gender: { type: String, required: true, trim: true },
    studentPhone: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    city: { type: String, default: '', trim: true },

    // Step 2: Educational Details
    collegeName: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    currentYear: { type: String, required: true, trim: true },

    // Step 3: Payment Details
    originalAmount: { type: Number, required: true },
    couponCode: { type: String, default: '', trim: true, uppercase: true },
    discountAmount: { type: Number, default: 0 },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    paymentStatus: {
      type: String,
      enum: ['success', 'pending', 'failed'],
      required: true,
    },
    transactionId: { type: String, required: true, trim: true },
    verificationStatus: {
      type: String,
      enum: ['under_verification', 'verified', 'rejected'],
      default: 'under_verification',
    },
    enrolledAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enrollment', enrollmentSchema);
