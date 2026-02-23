const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const Service = require('./models/Service');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log("Connected to Mongo");
        const service = await Service.findOne({ type: 'catering' });
        if (service) {
            console.log("Catering Service Found:");
            console.log(JSON.stringify(service.customization.cuisines[0].tiers[0], null, 2));
        } else {
            console.log("No catering service found.");
        }
        mongoose.disconnect();
    })
    .catch(err => console.error(err));
