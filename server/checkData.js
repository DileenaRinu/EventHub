const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Service = require('./models/Service');
const EventPackage = require('./models/EventPackage');

dotenv.config();

const checkData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected');

        const services = await Service.find({});
        console.log(`Services count: ${services.length}`);

        const events = await EventPackage.find({});
        console.log(`Events count: ${events.length}`);

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkData();
