const express = require('express');
const router = express.Router();
const ResourceData = require('../models/ResourceData');
const auth = require('../middleware/auth');

// GET /api/resources - list all with optional filters
router.get('/', auth, async (req, res) => {
    try {
        const { building, startDate, endDate, limit = 100, page = 1 } = req.query;
        const filter = {};
        if (building) filter.building = building;
        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }
        const data = await ResourceData.find(filter)
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));
        const total = await ResourceData.countDocuments(filter);
        res.json({ data, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/resources - add new entry
router.post('/', auth, async (req, res) => {
    try {
        const { date, building, electricityKwh, waterLiters } = req.body;
        const entry = await ResourceData.create({
            date, building, electricityKwh, waterLiters, createdBy: req.user.id
        });
        res.status(201).json(entry);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});
// POST /api/resources/bulk - add multiple entries
router.post('/bulk', auth, async (req, res) => {
    try {
        const entries = req.body.map(item => ({
            ...item,
            createdBy: req.user.id
        }));
        const inserted = await ResourceData.insertMany(entries);
        res.status(201).json({ message: `${inserted.length} entries added successfully`, inserted });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE /api/resources/:id
router.delete('/:id', auth, async (req, res) => {
    try {
        await ResourceData.findByIdAndDelete(req.params.id);
        res.json({ message: 'Entry deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
