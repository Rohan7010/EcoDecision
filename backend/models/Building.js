const mongoose = require('mongoose');

const buildingSchema = new mongoose.Schema({
    name: { type: String, required: true },
    buildingId: { type: String, unique: true, required: true },
    type: { type: String, enum: ['ACADEMIC', 'LAB', 'RESIDENTIAL', 'ADMINISTRATIVE', 'UTILITY'], required: true },
    constructionYear: { type: Number, required: true },
    totalArea: { type: Number, required: true }, // in sq ft
    floors: { type: Number, default: 1 },
    occupancy: { type: Number, default: 0 },
    targetElectricityReduction: { type: Number, default: 0 },
    targetWaterReduction: { type: Number, default: 0 },
    location: String,
    sensorStatus: { type: String, enum: ['Active', 'Inactive', 'Warning'], default: 'Active' },
    sustainabilityScore: { type: Number, default: 50, min: 0, max: 100 },
    manager: String,
    contactEmail: String,
    contactPhone: String,
    description: String,
    features: [String],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Building', buildingSchema);
