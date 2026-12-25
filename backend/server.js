require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const courseRoutes = require('./routes/courseRoutes');
const couponRoutes = require('./routes/couponRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const callbackRoutes = require('./routes/callbackRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const adminAuthRoutes = require('./routes/adminAuthRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Skillbridge API is running' });
});

// Routes
app.use('/api/courses', courseRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/callbacks', callbackRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin', adminAuthRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Skillbridge backend running on http://localhost:${PORT}`);
  });
});
