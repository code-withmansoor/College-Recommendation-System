require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const collegeRoutes = require('./routes/colleges');
const branchRoutes = require('./routes/branches');
const cutoffRoutes = require('./routes/cutoffs');
const rankingRoutes = require('./routes/rankings');
const placementRoutes = require('./routes/placements');
const feeRoutes = require('./routes/fees');
const infrastructureRoutes = require('./routes/infrastructure');
const recommendationRoutes = require('./routes/recommendations');
const favoriteRoutes = require('./routes/favorites');
const searchRoutes = require('./routes/searches');
const compareRoutes = require('./routes/compare');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

// REST API
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/colleges', collegeRoutes);
app.use('/api/branches', branchRoutes);
app.use('/api/cutoffs', cutoffRoutes);
app.use('/api/rankings', rankingRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/infrastructure', infrastructureRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/searches', searchRoutes);
app.use('/api/compare', compareRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', time: new Date().toISOString() } });
});

// 404 handler for unknown API routes
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

// Global error handler (consistent JSON envelope)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`College Recommendation & Admission Guidance System running on http://localhost:${PORT}`);
});

module.exports = app;
