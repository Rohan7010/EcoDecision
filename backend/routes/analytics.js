const express = require('express');
const router = express.Router();
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');

// GET /api/analytics/summary - dashboard KPIs
router.get('/summary', auth, async (req, res) => {
    try {
        const allData = await ResourceData.find({});

        const totalElectricity = allData.reduce((sum, d) => sum + d.electricityKwh, 0);
        const totalWater = allData.reduce((sum, d) => sum + d.waterLiters, 0);
        const carbonFootprint = (totalElectricity * 0.82).toFixed(2); // 0.82 kg CO2 per kWh

        // Highest consuming building
        const buildingStats = {};
        allData.forEach(d => {
            if (!buildingStats[d.building]) buildingStats[d.building] = { electricity: 0, water: 0, count: 0 };
            buildingStats[d.building].electricity += d.electricityKwh;
            buildingStats[d.building].water += d.waterLiters;
            buildingStats[d.building].count += 1;
        });

        const highestBuilding = Object.entries(buildingStats)
            .sort((a, b) => b[1].electricity - a[1].electricity)[0];

        // Sustainability score (lower consumption = higher score)
        const avgElectricity = totalElectricity / Math.max(allData.length, 1);
        const score = Math.max(0, Math.min(100, 100 - (avgElectricity / 5)));

        res.json({
            totalElectricity: totalElectricity.toFixed(2),
            totalWater: totalWater.toFixed(2),
            carbonFootprint,
            sustainabilityScore: score.toFixed(1),
            highestConsumingBuilding: highestBuilding ? highestBuilding[0] : 'N/A',
            buildingStats,
            totalEntries: allData.length
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/analytics/trends?period=daily|weekly|monthly&building=
router.get('/trends', auth, async (req, res) => {
    try {
        const { period = 'daily', building } = req.query;
        const filter = {};
        if (building) filter.building = building;

        // Last 90 days
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 90);
        filter.date = { $gte: cutoff };

        const data = await ResourceData.find(filter).sort({ date: 1 });

        const groupKey = (date) => {
            const d = new Date(date);
            if (period === 'daily') return d.toISOString().split('T')[0];
            if (period === 'weekly') {
                const weekStart = new Date(d);
                weekStart.setDate(d.getDate() - d.getDay());
                return weekStart.toISOString().split('T')[0];
            }
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        };

        const grouped = {};
        data.forEach(d => {
            const key = groupKey(d.date);
            if (!grouped[key]) grouped[key] = { electricity: 0, water: 0, count: 0 };
            grouped[key].electricity += d.electricityKwh;
            grouped[key].water += d.waterLiters;
            grouped[key].count += 1;
        });

        const trends = Object.entries(grouped).map(([date, vals]) => ({
            date,
            electricity: parseFloat(vals.electricity.toFixed(2)),
            water: parseFloat(vals.water.toFixed(2))
        }));

        res.json(trends);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET /api/analytics/buildings - per-building comparison
router.get('/buildings', auth, async (req, res) => {
    try {
        const data = await ResourceData.aggregate([
            {
                $group: {
                    _id: '$building',
                    totalElectricity: { $sum: '$electricityKwh' },
                    totalWater: { $sum: '$waterLiters' },
                    avgElectricity: { $avg: '$electricityKwh' },
                    avgWater: { $avg: '$waterLiters' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { totalElectricity: -1 } }
        ]);

        const result = data.map(b => ({
            building: b._id,
            totalElectricity: parseFloat(b.totalElectricity.toFixed(2)),
            totalWater: parseFloat(b.totalWater.toFixed(2)),
            avgElectricity: parseFloat(b.avgElectricity.toFixed(2)),
            avgWater: parseFloat(b.avgWater.toFixed(2)),
            sustainabilityScore: parseFloat(Math.max(0, Math.min(100, 100 - (b.avgElectricity / 5))).toFixed(1)),
            carbonFootprint: parseFloat((b.totalElectricity * 0.82).toFixed(2)),
            entryCount: b.count
        }));

        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
