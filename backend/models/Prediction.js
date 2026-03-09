const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({
    building: { type: String, required: true },
    type: { type: String, enum: ['electricity', 'water'], required: true },
    period: { type: String, enum: ['week', 'month'], default: 'week' },
    predictions: [{
        date: String,
        value: Number
    }],
    generatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prediction', predictionSchema);
