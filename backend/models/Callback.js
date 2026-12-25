const mongoose = require('mongoose');

const callbackSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: false,
    },
    courseSlug: { type: String, default: '' },
    courseTitle: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    mobileNo: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'success'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Callback', callbackSchema);
