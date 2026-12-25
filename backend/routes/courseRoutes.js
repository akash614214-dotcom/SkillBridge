const express = require('express');
const { getCourses, getCourseBySlug, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', (req, res, next) => (req.query.all === 'true' ? requireAdminAuth(req, res, next) : next()), getCourses);
router.post('/', requireAdminAuth, createCourse);
router.get('/:slug', getCourseBySlug);
router.put('/:id', requireAdminAuth, updateCourse);
router.delete('/:id', requireAdminAuth, deleteCourse);

module.exports = router;
