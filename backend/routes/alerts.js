const express = require('express');
const router = express.Router();
const axios = require('axios');
const Alert = require('../models/Alert');
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');
const { sendEmail } = require('../services/emailService');
const User = require('../models/User');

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

        // Send summary email if new alerts were detected
        if (newAlerts.length > 0) {
            try {
                const admin = await User.findOne({ role: 'admin' });
                const recipient = admin ? admin.email : process.env.SMTP_USER;
                const subject = `🚨 ${newAlerts.length} New Sustainability Alerts Detected`;
                const text = `The system has detected ${newAlerts.length} new anomalies in campus resource consumption.\n\n` + 
                             newAlerts.map(a => `- [${a.severity.toUpperCase()}] ${a.building}: ${a.message}`).join('\n') +
                             `\n\nLog in to the EcoDecision AI dashboard to review and resolve these issues.`;
                
                const html = `<h2>Sustainability Alerts</h2>
                              <p>The system has detected <strong>${newAlerts.length} new anomalies</strong> in campus resource consumption.</p>
                              <ul>
                                ${newAlerts.map(a => `<li><strong>[${a.severity.toUpperCase()}]</strong> ${a.building}: ${a.message}</li>`).join('')}
                              </ul>
                              <p><a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/alerts">View Alerts Dashboard</a></p>`;

                await sendEmail(recipient, subject, text, html);
            } catch (emailErr) {
                console.error('Failed to send alerts notification email:', emailErr.message);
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
