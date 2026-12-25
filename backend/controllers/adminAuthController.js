const { createAdminToken } = require('../middleware/adminAuth');

/**
 * POST /api/admin/login
 * Body: { email, password, secretCode }
 */
function loginAdmin(req, res) {
  const { email, password, secretCode } = req.body || {};

  const expectedEmail = process.env.ADMIN_EMAIL;
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const expectedSecret = process.env.ADMIN_SECRET_CODE;

  if (!expectedEmail || !expectedPassword || !expectedSecret) {
    return res.status(500).json({
      success: false,
      message: 'Admin authentication is not configured on the server.',
    });
  }

  const emailMatch =
    typeof email === 'string' && email.trim().toLowerCase() === expectedEmail.trim().toLowerCase();
  const passwordMatch = typeof password === 'string' && password === expectedPassword;
  const secretMatch =
    secretCode !== undefined && String(secretCode).trim() === String(expectedSecret).trim();

  if (!emailMatch || !passwordMatch || !secretMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email, password, or secret code.',
    });
  }

  const { token, expiresAt } = createAdminToken(expectedEmail.trim());
  return res.json({
    success: true,
    message: 'Authentication successful.',
    token,
    expiresAt,
  });
}

/**
 * GET /api/admin/verify
 */
function verifyAdminSession(req, res) {
  return res.json({
    success: true,
    message: 'Session valid.',
  });
}

module.exports = { loginAdmin, verifyAdminSession };
