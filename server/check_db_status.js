const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const Service = require('./models/Service');
const EventPackage = require('./models/EventPackage');
const Booking = require('./models/Booking');

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        const serviceCount = await Service.countDocuments();
        const eventCount = await EventPackage.countDocuments();
        const bookingCount = await Booking.countDocuments();

        console.log('Database Status:');
        console.log(`- Services: ${serviceCount}`);
        console.log(`- Events: ${eventCount}`);
        console.log(`- Bookings: ${bookingCount}`);

        if (eventCount === 0) {
            console.log('\nWARNING: EventPackage collection is empty!');
        }

        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
