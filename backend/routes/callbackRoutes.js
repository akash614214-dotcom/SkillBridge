const express = require('express');
const { createCallback, getCallbacks, updateCallbackStatus } = require('../controllers/callbackController');
const { requireAdminAuth } = require('../middleware/adminAuth');

const router = express.Router();

router.post('/', createCallback);
router.get('/', requireAdminAuth, getCallbacks);
router.patch('/:id/status', requireAdminAuth, updateCallbackStatus);

module.exports = router;
