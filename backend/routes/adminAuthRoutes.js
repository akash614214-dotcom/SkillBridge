const express = require('express');
const { loginAdmin, verifyAdminSession } = require('../controllers/adminAuthController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.post('/login', loginAdmin);
router.get('/verify', requireAdminAuth, verifyAdminSession);

module.exports = router;
