const mongoose = require('mongoose');
require('dotenv').config({ path: 'C:/Users/rohan/Desktop/SUSTAINABILITY/backend/.env' });

async function checkDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));

        const buildings = await db.collection('buildings').find({}).toArray();
        console.log('Buildings count:', buildings.length);
        if (buildings.length > 0) {
            console.log('First building sample:', buildings[0]);
        }

        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
}

checkDB();
