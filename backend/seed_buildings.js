const mongoose = require('mongoose');
require('dotenv').config();

const buildingSchema = new mongoose.Schema({
    name: { type: String, required: true },
    buildingId: { type: String, unique: true, required: true },
    type: { type: String, enum: ['ACADEMIC', 'LAB', 'RESIDENTIAL', 'ADMINISTRATIVE', 'UTILITY'], required: true },
    constructionYear: { type: Number, required: true },
    totalArea: { type: Number, required: true },
    sensorStatus: { type: String, default: 'Active' },
    sustainabilityScore: { type: Number, default: 75 }
});

const Building = mongoose.model('Building', buildingSchema);

const sampleBuildings = [
    { name: 'Founders Hall', buildingId: 'BLD-001', type: 'ACADEMIC', constructionYear: 1985, totalArea: 45000, sensorStatus: 'Active', sustainabilityScore: 94 },
    { name: 'Science Lab Omega', buildingId: 'BLD-002', type: 'LAB', constructionYear: 2010, totalArea: 32000, sensorStatus: 'Active', sustainabilityScore: 78 },
    { name: 'Willow Commons', buildingId: 'BLD-003', type: 'RESIDENTIAL', constructionYear: 2005, totalArea: 28000, sensorStatus: 'Warning', sustainabilityScore: 62 },
    { name: 'Admin Block', buildingId: 'BLD-004', type: 'ADMINISTRATIVE', constructionYear: 1990, totalArea: 15000, sensorStatus: 'Active', sustainabilityScore: 85 }
];

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected');

        await Building.deleteMany({});
        await Building.insertMany(sampleBuildings);
        console.log('Seeded 4 buildings');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seed();
