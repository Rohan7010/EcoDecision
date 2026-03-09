const mongoose = require('mongoose');

const resourceDataSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    building: { type: String, required: true },
    electricityKwh: { type: Number, required: true, min: 0 },
    waterLiters: { type: Number, required: true, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
});

resourceDataSchema.index({ date: 1, building: 1 });

module.exports = mongoose.model('ResourceData', resourceDataSchema);
