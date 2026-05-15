require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('express').json;
const db = require('./config/db');

const documentsRouter = require('./routes/documents');
const adminRouter = require('./routes/admin');

const app = express();

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND_URL }));
app.use(bodyParser());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/documents', documentsRouter);
app.use('/api/admin', adminRouter);

// error handler
app.use((err, req, res, next) => {
  console.error(err.stack || err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 4000;

db.connect().catch(() => {
  // connect will exit process on failure; if no URI, we continue so server can start for testing without DB
});

app.listen(PORT, () => {
  console.log(`CyberLedger API running on port ${PORT}`);
});
