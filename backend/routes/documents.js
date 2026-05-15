const express = require('express');
const router = express.Router();
const VerificationLog = require('../models/VerificationLog');
const nodemailer = require('nodemailer');

router.post('/log-verification', async (req, res) => {
  try {
    const { documentHash, documentId, verifierAddress, result, blockNumber, txHash, verifierIP } = req.body;
    const log = new VerificationLog({ documentHash, documentId, verifierAddress, verifierIP, result, blockNumber, txHash });
    await log.save();
    return res.status(201).json({ success: true, id: log._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/history/:hash', async (req, res) => {
  try {
    const hash = req.params.hash;
    const logs = await VerificationLog.find({ documentHash: hash }).sort({ timestamp: -1 }).limit(50).lean();
    const total = await VerificationLog.countDocuments({ documentHash: hash });
    return res.json({ hash, totalVerifications: total, logs });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/recent', async (req, res) => {
  try {
    const logs = await VerificationLog.find().sort({ timestamp: -1 }).limit(20).lean();
    return res.json(logs);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

router.post('/send-notification', async (req, res) => {
  const { to, documentId, result, documentName } = req.body;
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    console.log('Email not configured');
    return res.json({ success: false, error: 'Email not configured' });
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: parseInt(port, 10),
      secure: port == 465,
      auth: { user, pass }
    });

    const body = `Document: ${documentName}\nID: ${documentId}\nResult: ${result}\nVerified via CyberLedger blockchain verification system.`;

    await transporter.sendMail({
      from: user,
      to,
      subject: 'CyberLedger: Document Verification Result',
      text: body
    });

    return res.json({ success: true });
  } catch (err) {
    console.error('Email error', err.message || err);
    return res.status(500).json({ success: false, error: err.message || err });
  }
});

module.exports = router;
