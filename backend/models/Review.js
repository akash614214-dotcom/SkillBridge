const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: false,
    },
    courseTitle: { type: String, default: 'Skillbridge Program' },
    studentName: { type: String, required: true, trim: true },
    studentRole: { type: String, default: 'Learner', trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['under_verification', 'verified'],
      default: 'under_verification',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
