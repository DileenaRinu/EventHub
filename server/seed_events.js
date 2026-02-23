const mongoose = require('mongoose');
const dotenv = require('dotenv');
const EventPackage = require('./models/EventPackage');

dotenv.config();

const events = [
    {
        id: 'wedding',
        title: 'Wedding',
        image: '/images/wedding.jpg',
        description: 'Complete wedding planning services.'
    },
    {
        id: 'birthday',
        title: 'Birthday Party',
        image: '/images/birthday-party.jpg',
        description: 'Fun and memorable birthday celebrations.'
    },
    {
        id: '28th-day',
        title: '28th Day Ceremony',
        image: '/images/28th-day-ceremony.jpg',
        description: 'Traditional 28th day celebration.'
    },
    {
        id: 'baptism',
        title: 'Baptism',
        image: '/images/baptism.jpg',
        description: 'Celebrate the blessed occasion.'
    },
    {
        id: 'gathering',
        title: 'Gatherings',
        image: '/images/gathering.jpg',
        description: 'Family reunions and social get-togethers.'
    },
    {
        id: 'corporate',
        title: 'Co-operate Meetings',
        image: '/images/corporate-meeting.jpg',
        description: 'Professional business conferences and meets.'
    }
];

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(async () => {
    console.log('MongoDB Connected');

    // Clear existing events
    await EventPackage.deleteMany({});
    console.log('Cleared existing events');

    // Seed new events
    await EventPackage.insertMany(events);
    console.log('Events Seeded Successfully');

    process.exit();
}).catch(err => {
    console.error(err);
    process.exit(1);
});
