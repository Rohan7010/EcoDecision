const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    building: { type: String, required: true },
    type: { type: String, enum: ['electricity', 'water', 'combined'], required: true },
    message: { type: String, required: true },
    severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
    percentageIncrease: { type: Number },
    resolved: { type: Boolean, default: false },
    resolvedAt: { type: Date },
    timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Alert', alertSchema);
