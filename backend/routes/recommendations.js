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

        // Get list of buildings to process
        let buildingsToProcess = [];
        if (building) {
            buildingsToProcess = [building];
        } else {
            // Get unique buildings from ResourceData
            buildingsToProcess = await ResourceData.distinct('building');
            if (buildingsToProcess.length === 0) buildingsToProcess = ['Main Campus'];
        }

        const results = await Promise.all(buildingsToProcess.map(async (bName) => {
            // Fetch recent data for this building
            const data = await ResourceData.find({ building: bName }).sort({ date: -1 }).limit(20);

            const elecValues = data.length > 0 ? data.map(d => d.electricityKwh) : [0];
            const avgElec = elecValues.reduce((a, b) => a + b, 0) / Math.max(elecValues.length, 1);
            const avgWater = data.length > 0 ? data.reduce((sum, d) => sum + d.waterLiters, 0) / Math.max(data.length, 1) : 0;

            try {
                // Try Calling Python ML Recommendation Engine
                const mlRes = await axios.post(`${ML_SERVICE_URL}/recommend`, {
                    values: elecValues,
                    building: bName,
                    type: 'electricity'
                }, { timeout: 3000 });

                // Map Python recommendations to frontend structure
                return {
                    building: bName,
                    avgElectricityKwh: avgElec.toFixed(1),
                    avgWaterLiters: avgWater.toFixed(0),
                    carbonFootprintKg: (avgElec * 0.82).toFixed(1),
                    sustainabilityScore: Math.max(0, Math.min(100, 100 - (avgElec / 5))).toFixed(0),
                    priority: avgElec > 300 ? 'high' : avgElec > 150 ? 'medium' : 'low',
                    suggestions: mlRes.data.recommendations.map(r => `${r.title}: ${r.content} (${r.impact})`),
                    mlDriven: true
                };
            } catch (mlErr) {
                console.warn(`ML Service fallback for ${bName}:`, mlErr.message);

                const suggestions = [];
                if (avgElec > 200) {
                    suggestions.push('High energy consumption detected. Recommend retrofitting LED bulbs.');
                    suggestions.push('Optimize HVAC schedules for off-peak hours.');
                }
                if (avgWater > 2000) {
                    suggestions.push('Water usage above campus average. Check for leaks in main bathroom blocks.');
                }
                if (suggestions.length === 0) {
                    suggestions.push('Performance is optimal. Maintain current sustainability practices.');
                }

                return {
                    building: bName,
                    avgElectricityKwh: avgElec.toFixed(1),
                    avgWaterLiters: avgWater.toFixed(0),
                    carbonFootprintKg: (avgElec * 0.82).toFixed(1),
                    sustainabilityScore: Math.max(0, Math.min(100, 100 - (avgElec / 5))).toFixed(0),
                    priority: avgElec > 300 ? 'high' : avgElec > 150 ? 'medium' : 'low',
                    suggestions,
                    mlDriven: false
                };
            }
        }));

        res.json(results);
    } catch (err) {
        console.error('Recommendation Route Critical Error:', err);
        res.status(500).json({ message: err.message || 'Internal Server Error' });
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
