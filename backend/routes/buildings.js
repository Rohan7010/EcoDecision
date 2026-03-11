const express = require('express');
const router = express.Router();
const Building = require('../models/Building');
const auth = require('../middleware/auth');

// GET all buildings
router.get('/', auth, async (req, res) => {
    try {
        const buildings = await Building.find().sort({ createdAt: -1 });
        res.json(buildings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET single building
router.get('/:id', auth, async (req, res) => {
    try {
        const building = await Building.findById(req.params.id);
        if (!building) return res.status(404).json({ message: 'Building not found' });
        res.json(building);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST create new building
router.post('/', auth, async (req, res) => {
    try {
        const {
            name, buildingId, type, constructionYear, totalArea,
            floors, occupancy, targetElectricityReduction, targetWaterReduction,
            location, manager, contactEmail, contactPhone, description, features
        } = req.body;

        // Validate required fields
        if (!name || !buildingId || !type || !constructionYear || !totalArea) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Check if building ID already exists
        const existing = await Building.findOne({ buildingId });
        if (existing) {
            return res.status(400).json({ message: 'Building ID already exists' });
        }

        const building = new Building({
            name,
            buildingId,
            type,
            constructionYear,
            totalArea,
            floors: floors || 1,
            occupancy: occupancy || 0,
            targetElectricityReduction: targetElectricityReduction || 0,
            targetWaterReduction: targetWaterReduction || 0,
            location,
            manager,
            contactEmail,
            contactPhone,
            description,
            features: features || []
        });

        const savedBuilding = await building.save();
        res.status(201).json(savedBuilding);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// PATCH update building
router.patch('/:id', auth, async (req, res) => {
    try {
        const building = await Building.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!building) return res.status(404).json({ message: 'Building not found' });
        res.json(building);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE building
router.delete('/:id', auth, async (req, res) => {
    try {
        const building = await Building.findByIdAndDelete(req.params.id);
        if (!building) return res.status(404).json({ message: 'Building not found' });
        res.json({ message: 'Building deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
