const express = require('express');
const router = express.Router();
const Recommendation = require('../models/Recommendation');
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

// GET /api/recommendations
router.get('/', auth, async (req, res) => {
    try {
        const { building } = req.query;
        const filter = building ? { building } : {};

        // Fetch data for the building
        const data = await ResourceData.find(filter).sort({ date: -1 }).limit(30);
        if (data.length < 5) return res.json([]);

        const elecValues = data.map(d => d.electricityKwh);
        const bName = building || 'Entire Campus';

        // Call Python ML Recommendation Engine
        const mlRes = await axios.post(`${process.env.ML_SERVICE_URL}/recommend`, {
            values: elecValues,
            building: bName,
            type: 'electricity'
        });

        res.json(mlRes.data.recommendations);
    } catch (err) {
        console.error('Recommendation Engine Error:', err.message);
        res.status(500).json({ message: err.message });
    }
});

const generateFallbackSuggestions = (building) => {
    const suggestions = [];
    if (building.electricity > 300) {
        suggestions.push({
            action: 'Install LED lighting throughout the facility to reduce electricity by up to 30%.',
            priority: 'high'
        });
    }
    if (building.water > 2000) {
        suggestions.push({
            action: 'Install water-efficient fixtures and low-flow faucets.',
            priority: 'high'
        });
    }
    if (building.score < 50) {
        suggestions.push({
            action: 'Conduct an energy audit to identify high-consumption areas.',
            priority: 'medium'
        });
    }
    if (suggestions.length === 0) {
        suggestions.push({
            action: 'Excellent sustainability performance! Consider sharing best practices.',
            priority: 'low'
        });
    }
    return suggestions;
};

module.exports = router;
