require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ResourceData = require('../models/ResourceData');
const Alert = require('../models/Alert');

const BUILDINGS = ['Admin Block', 'Library', 'Science Lab', 'Dormitory A', 'Dormitory B'];

// Base consumption profiles per building
const profiles = {
    'Admin Block': { elec: 280, water: 1800, elecVar: 60, waterVar: 300 },
    'Library': { elec: 220, water: 1200, elecVar: 45, waterVar: 200 },
    'Science Lab': { elec: 350, water: 2500, elecVar: 80, waterVar: 500 },
    'Dormitory A': { elec: 180, water: 3000, elecVar: 40, waterVar: 600 },
    'Dormitory B': { elec: 175, water: 2900, elecVar: 35, waterVar: 550 },
};

const rand = (min, max) => Math.random() * (max - min) + min;

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await ResourceData.deleteMany({});
        await Alert.deleteMany({});
        console.log('🧹 Cleared existing data');

        // Create admin user
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash('admin123', salt);
        await User.create({
            username: 'admin',
            email: 'admin@ecodecision.ai',
            password: hashed,
            role: 'admin'
        });
        await User.create({
            username: 'manager',
            email: 'manager@ecodecision.ai',
            password: await bcrypt.hash('manager123', salt),
            role: 'manager'
        });
        console.log('👤 Created users: admin/admin123, manager/manager123');

        // Generate 180 days of data per building
        const records = [];
        const today = new Date();

        for (const building of BUILDINGS) {
            const p = profiles[building];
            for (let daysAgo = 180; daysAgo >= 0; daysAgo--) {
                const date = new Date(today);
                date.setDate(date.getDate() - daysAgo);

                // Weekend effect (lower on weekends for labs/admin)
                const dow = date.getDay();
                const weekendFactor = (dow === 0 || dow === 6) ? 0.65 : 1.0;

                // Seasonal effect (higher in summer months: June-Aug = months 5-7)
                const month = date.getMonth();
                const seasonFactor = (month >= 4 && month <= 7) ? 1.25 : 1.0;

                // Inject anomalies on some days
                const anomalyFactor = Math.random() < 0.03 ? rand(1.4, 1.8) : 1.0;

                const elec = Math.max(50, p.elec * weekendFactor * seasonFactor * anomalyFactor + rand(-p.elecVar, p.elecVar));
                const water = Math.max(200, p.water * weekendFactor * seasonFactor * anomalyFactor + rand(-p.waterVar, p.waterVar));

                records.push({
                    date,
                    building,
                    electricityKwh: parseFloat(elec.toFixed(2)),
                    waterLiters: parseFloat(water.toFixed(2))
                });
            }
        }

        await ResourceData.insertMany(records);
        console.log(`📊 Inserted ${records.length} resource data records`);

        // Seed sample alerts
        const alerts = [
            {
                building: 'Science Lab',
                type: 'electricity',
                message: 'Electricity usage in Science Lab increased 45.2% compared to average.',
                severity: 'high',
                percentageIncrease: 45.2
            },
            {
                building: 'Admin Block',
                type: 'water',
                message: 'Water usage in Admin Block increased 38.7% compared to average.',
                severity: 'medium',
                percentageIncrease: 38.7
            },
            {
                building: 'Dormitory A',
                type: 'electricity',
                message: 'Electricity usage in Dormitory A increased 62.1% compared to average.',
                severity: 'critical',
                percentageIncrease: 62.1
            },
            {
                building: 'Library',
                type: 'water',
                message: 'Water usage in Library increased 22.3% compared to average.',
                severity: 'low',
                percentageIncrease: 22.3,
                resolved: true,
                resolvedAt: new Date()
            }
        ];
        await Alert.insertMany(alerts);
        console.log('🚨 Seeded sample alerts');

        console.log('\n✅ Database seeded successfully!');
        console.log('📋 Login credentials:');
        console.log('   Admin:   admin / admin123');
        console.log('   Manager: manager / manager123');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err);
        process.exit(1);
    }
}

seed();
