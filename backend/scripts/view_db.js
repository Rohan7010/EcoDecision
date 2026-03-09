require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import models
const User = require('../models/User');
const ResourceData = require('../models/ResourceData');
const Alert = require('../models/Alert');
const Prediction = require('../models/Prediction');
const Recommendation = require('../models/Recommendation');

async function exportDatabase() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected.');

        const dbView = {
            exportDate: new Date().toISOString(),
            collections: {}
        };

        const collections = [
            { name: 'users', model: User },
            { name: 'resourceData', model: ResourceData },
            { name: 'alerts', model: Alert },
            { name: 'predictions', model: Prediction },
            { name: 'recommendations', model: Recommendation }
        ];

        for (const col of collections) {
            console.log(`Exporting ${col.name}...`);
            dbView.collections[col.name] = await col.model.find({}).limit(100).lean();
        }

        const outputPath = path.join(__dirname, '../database_view.json');
        fs.writeFileSync(outputPath, JSON.stringify(dbView, null, 2));

        console.log(`\n✅ Database view exported to: ${outputPath}`);
        console.log('You can now open this file in your editor to see the data.');

    } catch (err) {
        console.error('❌ Export failed:', err.message);
    } finally {
        await mongoose.connection.close();
    }
}

exportDatabase();
