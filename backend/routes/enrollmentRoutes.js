const express = require('express');
const {
  createEnrollment,
  getEnrollments,
  updateEnrollmentVerification,
} = require('../controllers/enrollmentController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.post('/', createEnrollment);
router.get('/', requireAdminAuth, getEnrollments);
router.patch('/:id/verify', requireAdminAuth, updateEnrollmentVerification);

module.exports = router;
