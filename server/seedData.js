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
        image: '/images/nasrani-sadhya.jpg',
        description: 'Exquisite food and beverage options for every occasion.',
        type: 'catering',
        pricingType: 'per-plate',
        customization: {
            cuisines: [
                {
                    name: 'Kerala Traditional Sadhya',
                    image: '/images/kerala-cuisine.jpg',
                    price: 350,
                    fixed_items: [
                        'Matta Rice',
                        'Parippu', 'Neyy', 'Sambar', 'Rasam', 'Pulissery', 'Mampazha Pulissery', 'Moru Curry',
                        'Avial', 'Thoran (Cabbage)', 'Mezhukkupuratti', 'Olan', 'Erissery', 'Kichadi (Cucumber)', 'Beetroot Pachadi',
                        'Pappadam', 'Banana Chips', 'Sharkara Varatti', 'Pazham (Banana)', 'Inji Puli', 'Lemon Pickle', 'Salt',
                        'Parippu Payasam', 'Semiya Payasam'
                    ],
                    includes: { kerala_rice: 1, kerala_curries: 7, kerala_sides: 14, kerala_savory: 10, kerala_desserts: 4 }
                },
                {
                    name: 'Nasrani Sadhya',
                    image: '/images/nasrani-sadhya.jpg',
                    price: 480,
                    fixed_items: ['Welcome Drink', 'Cutlet', 'Appam', 'Palappam', 'Chicken Stew', 'Beef Roast', 'Fish Molee', 'Matta Rice', 'Avial', 'Thoran', 'Kovakka Fry', 'Salad', 'Pickle', 'Buttermilk', 'Palarappayasam'],
                    includes: { nas_starters: 1, nas_breads: 2, nas_stews: 1, nas_meats: 2, nas_rice: 1, nas_sides: 4, nas_desserts: 1 }
                },
                {
                    name: 'North Indian',
                    image: '/images/north-indian-cuisine.jpg',
                    price: 450,
                    fixed_items: ['Paneer Tikka Masala', 'Mushroom Matar', 'Veg Jalfrezi', 'Dal Makhani', 'Garlic Naan', 'Butter Naan', 'Veg Pulao', 'Hyderabadi Biryani', 'Rasmalai', 'Gulab Jamun', 'Salad', 'Raita', 'Papad'],
                    includes: { ni_mains: 3, ni_dals: 1, ni_breads: 2, ni_rice: 2, ni_desserts: 2, ni_sides: 3 }
                },
                {
                    name: 'Chinese',
                    image: '/images/chinese-cuisine.jpg',
                    price: 420,
                    fixed_items: ['Veg Manchow Soup', 'Hot & Sour Soup', 'Egg Fried Rice', 'Chicken Hakka Noodles', 'Chilli Chicken Gravey', 'Dragon Chicken', 'Honey Chilli Potato', 'Spring Rolls'],
                    includes: { chi_soups: 2, chi_rice: 1, chi_noodles: 1, chi_mains: 2, chi_starters: 2 }
                }
            ],
            categories: {
                kerala_rice: { items: [], extraPrice: 30 },
                kerala_curries: { items: ['Pineapple Pulissery', 'Pachadi (Pineapple)', 'Kalan', 'Theeyal', 'Ash Gourd Kichadi'], extraPrice: 25 },
                kerala_sides: { items: ['Thoran (Beans)', 'Thoran (Carrot)', 'Koottu Curry', 'Vazhakka Thoran', 'Mushroom Thoran', 'Koottu Curry (Premium)', 'Ginger Thoran', 'Chena Mezhukkupuratti'], extraPrice: 20 },
                kerala_savory: { items: ['Sambharam'], extraPrice: 15 },
                kerala_pickles: { items: ['Mango Pickle', 'Garlic Pickle'], extraPrice: 10 },
                kerala_desserts: { items: ['Ada Pradhaman', 'Chakka Pradhaman', 'Boli', 'Palada Payasam', 'Paal Payasam'], extraPrice: 40 },

                nas_starters: { items: ['Welcome Drink', 'Chicken Cutlet', 'Veg Cutlet', 'Fish Cutlet', 'Beef Cutlet'], extraPrice: 40 },
                nas_breads: { items: ['Appam', 'Palappam', 'Vattayappam', 'Idiyappam', 'Kerala Parotta'], extraPrice: 25 },
                nas_stews: { items: ['Chicken Stew', 'Beef Stew', 'Mutton Stew', 'Veg Stew'], extraPrice: 50 },
                nas_meats: { items: ['Beef Fry', 'Beef Roast', 'Chicken Fry', 'Chicken Roast', 'Duck Roast', 'Pork Fry', 'Karimeen Pollichathu', 'Fish Molee', 'Fish Curry'], extraPrice: 120 },
                nas_rice: { items: ['Matta Rice', 'Biryani Rice', 'White Rice'], extraPrice: 30 },
                nas_sides: { items: ['Avial', 'Thoran', 'Melam', 'Kovakka Fry', 'Cabbage Thoran', 'Salad', 'Pickle', 'Buttermilk'], extraPrice: 20 },
                nas_desserts: { items: ['Palarappayasam', 'Fruit Salad', 'Ice Cream', 'Pudding'], extraPrice: 45 },

                ni_mains: { items: ['Butter Chicken', 'Paneer Butter Masala', 'Mutton Rogan Josh', 'Chicken Tikka Masala', 'Malai Kofta', 'Shahi Paneer', 'Kadhai Mushroom', 'Veg Jalfrezi'], extraPrice: 90 },
                ni_dals: { items: ['Dal Makhani', 'Dal Tadka', 'Dal Bukhara'], extraPrice: 40 },
                ni_breads: { items: ['Tandoori Roti', 'Butter Naan', 'Garlic Naan', 'Lachha Paratha', 'Stuffed Kulcha', 'Missi Roti'], extraPrice: 30 },
                ni_rice: { items: ['Jeera Rice', 'Veg Pulao', 'Chicken Biryani', 'Mutton Biryani', 'Zafrani Pulao'], extraPrice: 60 },
                ni_desserts: { items: ['Gulab Jamun', 'Rasmalai', 'Gajar Ka Halwa', 'Rasgulla', 'Kesari Phirni'], extraPrice: 50 },
                ni_sides: { items: ['Salad Bar', 'Mixed Raita', 'Boondi Raita', 'Assorted Papad', 'Mixed Pickle'], extraPrice: 25 },

                chi_soups: { items: ['Veg Sweet Corn Soup', 'Veg Manchow Soup', 'Hot & Sour Soup', 'Chicken Lemon Coriander Soup', 'Crab Meat Soup'], extraPrice: 40 },
                chi_rice: { items: ['Veg Fried Rice', 'Egg Fried Rice', 'Chicken Fried Rice', 'Schezwan Fried Rice', 'Burnt Garlic Rice'], extraPrice: 50 },
                chi_noodles: { items: ['Veg Hakka Noodles', 'Chicken Hakka Noodles', 'Singapore Meat Noodles', 'Chilli Garlic Noodles'], extraPrice: 50 },
                chi_mains: { items: ['Gobi Manchurian', 'Chilli Chicken', 'Dragon Chicken', 'Chicken Manchurian', 'Chilli Fish', 'Prawns in Black Bean Sauce'], extraPrice: 100 },
                chi_starters: { items: ['Spring Rolls', 'Honey Chilli Potato', 'Crispy Lamb', 'Dim Sums', 'Chicken Lollipop'], extraPrice: 70 },
                chi_desserts: { items: ['Darsaan with Ice Cream', 'Date Pancakes', 'Fried Ice Cream'], extraPrice: 60 }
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
            sessions: [
                { name: 'Pre-wedding Shoot', price: 20000, description: 'Outdoor shoot, soft copy of photos, save the date videos and photos' },
                { name: 'Post-wedding Shoot', price: 20000, description: 'Creative shoot, Soft copy of photos and videos' }
            ],
            addons: [
                { name: 'Drone Coverage', price: 8000, description: 'Aerial shots of the venue and crowd.', type: 'per-day' },
                { name: 'Candid Photography', price: 10000, description: 'Natural, unposed moments.', type: 'per-day' },
                { name: 'Album Upgrade', price: 7000, description: 'Upgrade to 80-page premium synthetic album.', type: 'fixed' },
                { name: 'Live Streaming', price: 8000, description: 'YouTube/Facebook live streaming.', type: 'per-day' },
                { name: 'LED Wall (8x12)', price: 12000, description: 'For live display of events.', type: 'per-day' },
                { name: 'Crane/Jib', price: 15000, description: 'Cinematic high-angle shots.', type: 'per-day' }
            ]
        }
    },
    {
        id: 3,
        title: 'Emcee',
        image: '/images/formal-emcee.jpg',
        description: 'Professional hosts to entertain your guests.',
        type: 'emcee',
        pricingType: 'fixed',
        price: 0,
        customization: {
            types: [
                { id: 'formal', label: 'Junior Emcee', price: 5000, description: 'Basic hosting & announcements', image: '/images/formal-emcee.jpg' },
                { id: 'interactive', label: 'Senior Emcee', price: 12000, description: 'Interactive games & crowd engagement', image: '/images/interactive-emcee.jpg' }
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
        price: 0,
        customization: {
            desserts: [
                { name: 'Cupcakes', price: 60, unit: 'per pc', image: '/images/cupcakes.jpg' },
                { name: 'Popsicles', price: 80, unit: 'per pc', image: '/images/popsicles.jpg' },
                { name: 'Donuts', price: 50, unit: 'per pc', image: '/images/donuts.jpg' },
                { name: 'Lollipops', price: 40, unit: 'per pc', image: '/images/lolipops.jpg' },
                { name: 'Slice Cakes', price: 90, unit: 'per pc', image: '/images/slice cakes.jpg' }
            ],
            flavors: [
                { name: 'Vanilla', price: 500, image: '/images/vanilla cake.jpg' },
                { name: 'Chocolate Truffle', price: 700, image: '/images/chocolate truffle cake.jpg' },
                { name: 'Red Velvet', price: 500, image: '/images/Red Velvet Cake.jpg' },
                { name: 'Butterscotch', price: 900, image: '/images/Butterscotch Cake.jpg' },
                { name: 'Blueberry', price: 800, image: '/images/blueberry cake.jpg' },
                { name: 'Exotic Fruit', price: 1000, image: '/images/birthday-party.jpg' }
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
        pricingType: 'tiered',
        price: 20000,
        customization: {
            styles: ['Floral', 'Modern', 'Traditional', 'Rustic', 'Luxury'],
            addons: [
                { name: 'Photo Booth', price: 5000 },
                { name: 'LED Walkway', price: 8000 },
                { name: 'Flower Rain Machine', price: 3000 },
                { name: 'Smoke Machine', price: 4000, description: 'Low fog effect for first dance' },
                { name: 'Bubble Machine', price: 2500, description: 'Continuous stream of bubbles' },
                { name: 'Fireworks (Cold Pyros)', price: 3000, description: 'Safe indoor sparkling fountains (Pair)' },
                { name: 'Dance Floor', price: 15000, description: 'Acrylic/LED dance floor' },
                { name: 'Confetti Blast', price: 2000, description: 'Paper/Metallic confetti shot' },
                { name: 'Laser Show', price: 8000, description: 'Beam projection show' }
            ]
        }
    },

    {
        id: 9,
        title: 'Music',
        image: '/images/DJ.jpg',
        description: 'Live music & entertainment (Per Day).',
        type: 'music',
        pricingType: 'fixed',
        price: 8000,
        customization: {
            options: [
                { name: 'Violin', price: 8000, description: 'Solo Violinist (Per Day)', image: '/images/violinist.jpg' },
                { name: 'Piano', price: 10000, description: 'Solo Pianist (Per Day)', image: '/images/piano.jpg' },
                { name: 'Live Band', price: 25000, description: 'Full Band (Per Day)', image: '/images/gathering.jpg' },
                { name: 'Chenda Melam', price: 15000, description: 'Traditional Ensemble (Per Day)', image: '/images/chendamelam.jpg' },
                { name: 'DJ', price: 12000, description: 'Pro DJ with Console (Per Day)', image: '/images/DJ.jpg' }
            ]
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
