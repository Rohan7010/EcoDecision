require('dotenv').config();
const mongoose = require('mongoose');
const ResourceData = require('./models/ResourceData');

async function check() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const count = await ResourceData.countDocuments({});
        console.log('Database URL:', process.env.MONGO_URI);
        console.log('ResourceData Count:', count);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
check();
