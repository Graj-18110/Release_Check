const express = require('express');
const cors = require('cors');
require('dotenv').config();

const releaseRoutes = require('./routes/releaseRoutes');

const app = express();


app.use(cors());
app.use(express.json());


app.use('/api/releases', releaseRoutes);


app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'release-checklist-api',
    time: new Date().toISOString()
  });
});


app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});


app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'An internal server error occurred.' });
});

const PORT = process.env.PORT || 5000;


if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`=========================================`);
    console.log(`🚀 API Server running on port ${PORT}`);
    console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`=========================================`);
  });
}

module.exports = app;
