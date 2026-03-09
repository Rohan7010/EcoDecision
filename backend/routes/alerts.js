const express = require('express');
const router = express.Router();
const axios = require('axios');
const Alert = require('../models/Alert');
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');

// GET /api/alerts - list alerts
router.get('/', auth, async (req, res) => {
    try {
        const { resolved, building, limit = 50 } = req.query;
        const filter = {};
        if (resolved !== undefined) filter.resolved = resolved === 'true';
        if (building) filter.building = building;
        const alerts = await Alert.find(filter).sort({ timestamp: -1 }).limit(parseInt(limit));
        res.json(alerts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/alerts/detect - run anomaly detection
router.post('/detect', auth, async (req, res) => {
    try {
        const buildings = ['Admin Block', 'Library', 'Science Lab', 'Dormitory A', 'Dormitory B'];
        const newAlerts = [];

        for (const building of buildings) {
            const recentData = await ResourceData.find({ building }).sort({ date: -1 }).limit(30);
            if (recentData.length < 5) continue;

            const elecValues = recentData.map(d => d.electricityKwh);
            const waterValues = recentData.map(d => d.waterLiters);

            // Call Python ML service for anomaly detection
            try {
                const [elecAnomalies, waterAnomalies] = await Promise.all([
                    axios.post(`${process.env.ML_SERVICE_URL}/anomalies`, {
                        values: elecValues, building, type: 'electricity'
                    }),
                    axios.post(`${process.env.ML_SERVICE_URL}/anomalies`, {
                        values: waterValues, building, type: 'water'
                    })
                ]);

                for (const anomaly of elecAnomalies.data.anomalies) {
                    const alert = await Alert.create({
                        building, type: 'electricity',
                        message: anomaly.message,
                        severity: anomaly.severity,
                        percentageIncrease: anomaly.percentage_increase
                    });
                    newAlerts.push(alert);
                }

                for (const anomaly of waterAnomalies.data.anomalies) {
                    const alert = await Alert.create({
                        building, type: 'water',
                        message: anomaly.message,
                        severity: anomaly.severity,
                        percentageIncrease: anomaly.percentage_increase
                    });
                    newAlerts.push(alert);
                }
            } catch (err) {
                console.error(`ML Anomaly detection failed for ${building}:`, err.message);
            }
        }

        res.json({ detected: newAlerts.length, alerts: newAlerts });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH /api/alerts/:id/resolve
router.patch('/:id/resolve', auth, async (req, res) => {
    try {
        const alert = await Alert.findByIdAndUpdate(
            req.params.id,
            { resolved: true, resolvedAt: new Date() },
            { new: true }
        );
        res.json(alert);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
