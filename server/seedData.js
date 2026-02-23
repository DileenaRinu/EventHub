const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Service = require('./models/Service');
const EventPackage = require('./models/EventPackage');

dotenv.config();

// Data to seed (Copied from frontend constants)
const servicesData = [
    {
        id: 1,
        title: 'Catering',
        image: '/images/catering.jpg',
        description: 'Exquisite food and beverage options.',
        type: 'catering',
        pricingType: 'per-plate',
        customization: {
            cuisines: [
                { name: 'North Indian', image: '/images/north-indian-cuisine.jpg' },
                { name: 'Nasrani Sadhya', image: '/images/nasrani-sadhya.jpg' },
                { name: 'Kerala Traditional', image: '/images/kerala-cuisine.jpg' },
                { name: 'Chinese', image: '/images/chinese-cuisine.jpg' },
                { name: 'Arabic', image: '/images/arabic-cuisine.jpg' }
            ],
            checklist: {
                'North Indian': ['Butter Chicken', 'Paneer Butter Masala', 'Dal Makhani', 'Chicken Tikka', 'Tandoori Roti', 'Garlic Naan', 'Jeera Rice', 'Chicken Biryani', 'Mutton Rogan Josh', 'Gulab Jamun', 'Rasmalai'],
                'Nasrani Sadhya': [
                    'Welcome Drink', 'Cutlet',
                    'Appam', 'Vattayappam', 'Palappam',
                    'Chicken Stew', 'Beef Stew', 'Mutton Stew',
                    'Duck Roast', 'Karimeen Pollichathu', 'Fish Molee', 'Fish Curry',
                    'Beef Fry', 'Pork Fry', 'Chicken Roast', 'Chicken Fry',
                    'Matta Rice', 'Ghee Rice',
                    'Avial', 'Melam', 'Kovakka Fry', 'Cabbage Thoran', 'Salad', 'Pickle', 'Buttermilk',
                    
                ],
                'Kerala Traditional': ['Sadya (24 items)', 'Palada Payasam', 'Semiya Payasam', 'Sharkara Varatti', 'Banana Chips', 'Pappadam', 'Inji Puli', 'Avial', 'Thoran', 'Sambar', 'Rasam', 'Buttermilk'],
                'Chinese': ['Chicken Fried Rice', 'Veg Hakka Noodles', 'Gobi Manchurian', 'Chilli Chicken', 'Schezwan Fried Rice', 'Dragon Chicken', 'Spring Rolls', 'Sweet Corn Soup'],
                'Arabic': ['Chicken Mandi', 'Mutton Mandi', 'Al Faham', 'Kabsa', 'Hummus & Pita', 'Grilled Platter', 'Shawarma Roll', 'Kunafa', 'Arabic Salad']
            }
        }
    },
    {
        id: 2,
        title: 'Photography & Videography',
        image: '/images/wedding.jpg',
        description: 'Capture every moment professionally.',
        type: 'photography',
        pricingType: 'per-day',
        price: 15000,
        customization: {
            options: ['Pre-wedding Shoot', 'Post-wedding Shoot', 'Wedding Day', 'Reception', 'Save the Date Video', 'Candid Photography', 'Drone Coverage']
        }
    },
    {
        id: 3,
        title: 'Emcee',
        image: '/images/formal-emcee.jpg',
        description: 'Professional hosts to entertain your guests.',
        type: 'emcee',
        pricingType: 'variable',
        price: 5000,
        customization: {
            types: [
                { id: 'formal', label: 'Formal Hosting', description: 'Professional hosting for formal functions.', image: '/images/formal-emcee.jpg' },
                { id: 'interactive', label: 'Interactive Hosting', description: 'Hosting with games and interactive sessions.', image: '/images/interactive-emcee.jpg' }
            ],
            profiles: [
                { name: 'Riya Jose', image: '/images/interactive-emcee.jpg', specialty: 'Interactive' },
                { name: 'Goutham Krishna', image: '/images/formal-emcee.jpg', specialty: 'Formal' },
                { name: 'Ann Mariya', image: '/images/gathering.jpg', specialty: 'Both' }
            ]
        }
    },
    {
        id: 4,
        title: 'Cake',
        image: '/images/birthday-party.jpg',
        description: 'Delicious custom cakes.',
        type: 'cake',
        pricingType: 'variable',
        price: 1500,
        customization: {
            flavors: [
                { name: 'Vanilla', image: '/images/birthday-party.jpg' },
                { name: 'Chocolate Truffle', image: '/images/birthday-party.jpg' },
                { name: 'Red Velvet', image: '/images/birthday-party.jpg' },
                { name: 'Black Forest', image: '/images/birthday-party.jpg' },
                { name: 'Butterscotch', image: '/images/birthday-party.jpg' },
                { name: 'Blueberry', image: '/images/birthday-party.jpg' }
            ],
            weights: ['1kg', '2kg', '3kg', '5kg+']
        }
    },
    {
        id: 5,
        title: 'Decor',
        image: '/images/stage-decoration.jpg',
        description: 'Stunning decorations to set the mood.',
        type: 'decor',
        pricingType: 'variable',
        price: 20000,
        customization: {
            themes: ['Floral', 'Modern', 'Traditional', 'Rustic', 'Luxury'],
            items: ['Stage Decor', 'Entrance Arch', 'Table Centerpieces', 'Lighting']
        }
    },
    {
        id: 6,
        title: 'Effects',
        image: '/images/stage-decoration.jpg',
        description: 'Special effects for grand entries.',
        type: 'effects',
        pricingType: 'variable',
        price: 5000,
        customization: {
            options: ['Fog Machine', 'Cold Pyros', 'Confetti Blast', 'Bubble Machine', 'Laser Show']
        }
    },
    {
        id: 8,
        title: 'Dance Team',
        image: '/images/gathering.jpg',
        description: 'Professional dancers for entertainment.',
        type: 'dance',
        pricingType: 'variable',
        price: 8000,
        customization: {
            styles: ['Cinematic', 'Traditional', 'Flash Mob', 'Contemporary']
        }
    },
    {
        id: 9,
        title: 'Music',
        image: '/images/DJ.jpg',
        description: 'Live music bands and instrumentalists.',
        type: 'music',
        pricingType: 'variable',
        price: 10000,
        customization: {
            options: ['Live Band', 'Violinist', 'Saxophonist', 'Chenda Melam']
        }
    }
];

const eventPackages = [
    {
        id: 'wedding',
        title: 'Wedding',
        image: '/images/wedding.jpg',
        description: 'Complete wedding planning services.',
    },
    {
        id: 'birthday',
        title: 'Birthday Party',
        image: '/images/birthday-party.jpg',
        description: 'Fun and memorable birthday celebrations.',
    },
    {
        id: '28th-day',
        title: '28th Day Ceremony',
        image: '/images/28th-day-ceremony.jpg',
        description: 'Traditional 28th day celebration.',
    },
    {
        id: 'baptism',
        title: 'Baptism',
        image: '/images/baptism.jpg',
        description: 'Celebrate the blessed occasion.',
    },
    {
        id: 'gathering',
        title: 'Gatherings',
        image: '/images/gathering.jpg',
        description: 'Family reunions and social get-togethers.',
    },
    {
        id: 'corporate',
        title: 'Co-operate Meetings',
        image: '/images/corporate-meeting.jpg',
        description: 'Professional business conferences and meets.',
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        // Clear existing (optional, but good for clean state)
        // await Service.deleteMany({});
        // await EventPackage.deleteMany({});
        // Check if data exists before clearing? 
        // Let's us upsert logic or just clear. To be safe, let's clear and re-seed to ensure latest structure.

        await Service.deleteMany({});
        await Service.insertMany(servicesData);
        console.log('Services Seeded');

        await EventPackage.deleteMany({});
        await EventPackage.insertMany(eventPackages);
        console.log('Events Seeded');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
