const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Service = require('./models/Service');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const services = await Service.find({}, 'id title type');
        console.log('Services in DB:');
        console.log(services);
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
