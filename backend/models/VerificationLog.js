const mongoose = require('mongoose');

const VerificationLogSchema = new mongoose.Schema({
  documentHash: { type: String, required: true, index: true },
  documentId: { type: String },
  verifierAddress: { type: String },
  verifierIP: { type: String },
  result: {
    type: String,
    enum: ['valid', 'tampered', 'not_found', 'revoked'],
    required: true
  },
  timestamp: { type: Date, default: Date.now, index: true },
  network: { type: String, default: 'polygon-amoy' },
  blockNumber: { type: Number },
  txHash: { type: String }
});

module.exports = mongoose.model('VerificationLog', VerificationLogSchema);
