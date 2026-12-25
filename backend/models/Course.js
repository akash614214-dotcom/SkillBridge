const mongoose = require('mongoose');

const syllabusModuleSchema = new mongoose.Schema(
  {
    moduleTitle: { type: String, required: true },
    topics: [{ type: String, required: true }],
  },
  { _id: false }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    category: { type: String, required: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    price: { type: Number, required: true },
    originalPrice: { type: Number, required: true },
    duration: { type: String, required: true },
    format: { type: String, default: 'Live + Recorded' },
    thumbnailUrl: { type: String, default: '' },
    highlights: [{ type: String }],
    syllabus: [syllabusModuleSchema],
    trainerName: { type: String, default: 'Aarav Sharma' },
    trainerRole: { type: String, default: 'Lead AI & Full-Stack Architect' },
    rating: { type: Number, default: 4.9 },
    reviewCount: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Course', courseSchema);
