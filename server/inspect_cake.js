const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Service = require('./models/Service');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const cakeService = await Service.findOne({ type: 'cake' });
        console.log('Cake Service Data:');
        console.log(JSON.stringify(cakeService, null, 2));
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
