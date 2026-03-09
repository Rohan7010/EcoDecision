const express = require('express');
const router = express.Router();
const axios = require('axios');
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');

// GET /api/predictions?building=&type=electricity|water&period=week|month
router.get('/', auth, async (req, res) => {
    try {
        const { building = 'Admin Block', type = 'electricity', period = 'week' } = req.query;

        // Get historical data
        const data = await ResourceData.find({ building }).sort({ date: 1 }).limit(90);
        if (data.length < 5) {
            return res.status(400).json({ message: 'Insufficient data (need at least 5 entries)' });
        }

        const values = data.map(d => type === 'electricity' ? d.electricityKwh : d.waterLiters);
        const dates = data.map(d => d.date.toISOString().split('T')[0]);

        // Try Python ML service first, fallback to JS linear regression
        try {
            const mlResponse = await axios.post(`${process.env.ML_SERVICE_URL}/predict`, {
                values, dates, period, type
            }, { timeout: 5000 });
            return res.json(mlResponse.data);
        } catch {
            // JS fallback: simple linear regression
            const predictions = linearRegressionPredict(values, dates, period);
            return res.json({ building, type, period, predictions, method: 'linear_regression_js' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

function linearRegressionPredict(values, dates, period) {
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = values.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, xi, i) => acc + xi * values[i], 0);
    const sumXX = x.reduce((acc, xi) => acc + xi * xi, 0);
    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    const days = period === 'week' ? 7 : 30;
    const lastDate = new Date(dates[dates.length - 1]);
    const predictions = [];

    for (let i = 1; i <= days; i++) {
        const futureDate = new Date(lastDate);
        futureDate.setDate(futureDate.getDate() + i);
        const predicted = Math.max(0, slope * (n + i - 1) + intercept);
        // Add seasonal noise
        const noise = 1 + (Math.sin(i * 0.5) * 0.05);
        predictions.push({
            date: futureDate.toISOString().split('T')[0],
            value: parseFloat((predicted * noise).toFixed(2))
        });
    }
    return predictions;
}

module.exports = router;
