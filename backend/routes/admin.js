const express = require('express');
const router = express.Router();
const VerificationLog = require('../models/VerificationLog');
const requireApiKey = require('../middleware/apiKey');

router.use(requireApiKey);

router.get('/stats', async (req, res) => {
  try {
    const totalVerifications = await VerificationLog.countDocuments();
    const startOfToday = new Date();
    startOfToday.setHours(0,0,0,0);
    const verifiedToday = await VerificationLog.countDocuments({ timestamp: { $gte: startOfToday } });
    const tamperedCount = await VerificationLog.countDocuments({ result: 'tampered' });
    const notFoundCount = await VerificationLog.countDocuments({ result: 'not_found' });
    return res.json({ totalVerifications, verifiedToday, tamperedCount, notFoundCount });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/recent-activity', async (req, res) => {
  try {
    const logs = await VerificationLog.find().sort({ timestamp: -1 }).limit(50).lean();
    return res.json(logs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
