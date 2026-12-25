const express = require('express');
const { createEnquiry, getEnquiries, updateEnquiryStatus } = require('../controllers/enquiryController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.post('/', createEnquiry);
router.get('/', requireAdminAuth, getEnquiries);
router.patch('/:id/status', requireAdminAuth, updateEnquiryStatus);

module.exports = router;
