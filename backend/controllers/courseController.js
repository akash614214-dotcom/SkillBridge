const Course = require('../models/Course');

/**
 * GET /api/courses
 * Supports optional query params: search, category, level
 */
async function getCourses(req, res) {
  try {
    const { search, category, level, all } = req.query;
    const filter = all === 'true' ? {} : { isPublished: true };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (level && level !== 'All') {
      filter.level = level;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { shortDescription: regex },
        { category: regex },
      ];
    }

    const courses = await Course.find(filter).sort({ createdAt: 1 });
    res.json({ success: true, count: courses.length, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch courses', error: error.message });
  }
}

/**
 * GET /api/courses/:slug
 */
async function getCourseBySlug(req, res) {
  try {
    const course = await Course.findOne({ slug: req.params.slug, isPublished: true });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, data: course });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch course', error: error.message });
  }
}

/**
 * POST /api/courses
 */
async function createCourse(req, res) {
  try {
    const {
      title,
      shortDescription,
      fullDescription,
      category,
      level,
      price,
      originalPrice,
      duration,
      format,
      trainerName,
      rating,
      isPublished,
      highlights,
    } = req.body;

    if (!title || !shortDescription || !fullDescription || !category || !price || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Course heading, about/description, category, duration, and price are required.',
      });
    }

    const baseSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const existing = await Course.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const course = await Course.create({
      title: title.trim(),
      slug,
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim(),
      category: category.trim(),
      level: level || 'Beginner',
      price: Number(price),
      originalPrice: Number(originalPrice || price),
      duration: duration.trim(),
      format: (format || 'Live + Recorded').trim(),
      trainerName: (trainerName || 'Darshan Sharma').trim(),
      rating: rating ? Number(rating) : 4.9,
      highlights: Array.isArray(highlights) ? highlights.filter(Boolean) : [],
      isPublished: isPublished !== false,
    });

    res.status(201).json({
      success: true,
      message: 'Course listed successfully!',
      data: course,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to list course', error: error.message });
  }
}

/**
 * PUT /api/courses/:id
 */
async function updateCourse(req, res) {
  try {
    const {
      title,
      shortDescription,
      fullDescription,
      category,
      level,
      price,
      originalPrice,
      duration,
      format,
      trainerName,
      rating,
      isPublished,
      highlights,
    } = req.body;

    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (shortDescription !== undefined) updates.shortDescription = shortDescription.trim();
    if (fullDescription !== undefined) updates.fullDescription = fullDescription.trim();
    if (category !== undefined) updates.category = category.trim();
    if (level !== undefined) updates.level = level;
    if (price !== undefined) updates.price = Number(price);
    if (originalPrice !== undefined) updates.originalPrice = Number(originalPrice);
    if (duration !== undefined) updates.duration = duration.trim();
    if (format !== undefined) updates.format = format.trim();
    if (trainerName !== undefined) updates.trainerName = trainerName.trim();
    if (rating !== undefined) updates.rating = Number(rating);
    if (typeof isPublished === 'boolean') updates.isPublished = isPublished;
    if (Array.isArray(highlights)) updates.highlights = highlights.filter(Boolean);

    const updated = await Course.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({
      success: true,
      message: updated.isPublished ? 'Course updated & published!' : 'Course saved as draft!',
      data: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update course', error: error.message });
  }
}

/**
 * DELETE /api/courses/:id
 */
async function deleteCourse(req, res) {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete course', error: error.message });
  }
}

module.exports = { getCourses, getCourseBySlug, createCourse, updateCourse, deleteCourse };
