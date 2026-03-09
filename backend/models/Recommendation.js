const mongoose = require('mongoose');

const recommendationSchema = new mongoose.Schema({
    building: { type: String, required: true },
    sustainabilityScore: { type: Number, min: 0, max: 100 },
    carbonFootprintKg: { type: Number },
    suggestions: [{ type: String }],
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    generatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Recommendation', recommendationSchema);
