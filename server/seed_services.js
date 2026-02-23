console.log("Starting seed script...");
const mongoose = require('mongoose');
const dotenv = require('dotenv');
// Load env BEFORE requiring models if models use env (unlikely but good practice)
dotenv.config();

console.log("Environment loaded.");
console.log("MONGO_URI length:", process.env.MONGO_URI ? process.env.MONGO_URI.length : "undefined");

const Service = require('./models/Service');

const servicesData = [
    {
        id: 1,
        title: 'Catering',
        image: '/images/nasrani-sadhya.jpg',
        description: 'Exquisite food and beverage options with tiered pricing.',
        type: 'catering',
        pricingType: 'tiered', // changed from per-plate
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
                    name: 'North Indian',
                    image: '/images/north-indian-cuisine.jpg',
                    price: 450,
                    fixed_items: ['Roti', 'Naan', 'Butter Naan', 'Butter Chicken', 'Dal Makhani', 'Paneer Butter Masala', 'Jeera Rice', 'Vegetable Pulao', 'Gulab Jamun', 'Rasgulla'],
                    includes: { ni_breads: 3, ni_curries: 3, ni_rice: 2, ni_desserts: 2 }
                },
                {
                    name: 'Chinese',
                    image: '/images/chinese-cuisine.jpg',
                    price: 420,
                    fixed_items: ['Sweet Corn Soup', 'Gobi Manchurian', 'Spring Rolls', 'Veg Fried Rice', 'Hakka Noodles', 'Schezwan Chicken', 'Chilli Chicken'],
                    includes: { chi_soups: 1, chi_starters: 2, chi_noodles_rice: 2, chi_gravies: 2 }
                },
                {
                    name: 'Nasrani Sadhya',
                    image: '/images/nasrani-sadhya.jpg',
                    price: 480,
                    fixed_items: ['Welcome Drink', 'Cutlet', 'Appam', 'Palappam', 'Chicken Stew', 'Beef Roast', 'Fish Molee', 'Matta Rice', 'Avial', 'Thoran', 'Kovakka Fry', 'Salad', 'Pickle', 'Buttermilk', 'Palarappayasam'],
                    includes: { nas_starters: 1, nas_breads: 2, nas_stews: 1, nas_meats: 2, nas_rice: 1, nas_sides: 4, nas_desserts: 1 }
                }
            ],
            // Strictly Separated Categories
            categories: {
                // --- KERALA TRADITIONAL ---
                kerala_rice: { extraPrice: 30, items: [] },
                kerala_curries: { extraPrice: 25, items: ['Pineapple Pulissery', 'Pachadi (Pineapple)', 'Kalan', 'Theeyal', 'Ash Gourd Kichadi'] },
                kerala_sides: { extraPrice: 20, items: ['Thoran (Beans)', 'Thoran (Carrot)', 'Koottu Curry', 'Vazhakka Thoran', 'Mushroom Thoran', 'Koottu Curry (Premium)', 'Ginger Thoran', 'Chena Mezhukkupuratti'] },
                kerala_savory: { extraPrice: 15, items: ['Sambharam'] },
                kerala_pickles: { extraPrice: 10, items: ['Mango Pickle', 'Garlic Pickle'] },
                kerala_desserts: { extraPrice: 40, items: ['Ada Pradhaman', 'Chakka Pradhaman', 'Boli', 'Palada Payasam', 'Paal Payasam'] },

                // --- SADHYA ---
                nas_starters: { extraPrice: 40, items: ['Welcome Drink', 'Chicken Cutlet', 'Veg Cutlet', 'Fish Cutlet', 'Beef Cutlet'] },
                nas_breads: { extraPrice: 25, items: ['Appam', 'Palappam', 'Vattayappam', 'Idiyappam', 'Kerala Parotta'] },
                nas_stews: { extraPrice: 50, items: ['Chicken Stew', 'Beef Stew', 'Mutton Stew', 'Veg Stew'] },
                nas_meats: { extraPrice: 120, items: ['Beef Fry', 'Beef Roast', 'Chicken Fry', 'Chicken Roast', 'Duck Roast', 'Pork Fry', 'Karimeen Pollichathu', 'Fish Molee', 'Fish Curry'] },
                nas_rice: { extraPrice: 30, items: ['Matta Rice', 'Biryani Rice', 'White Rice'] },
                nas_sides: { extraPrice: 20, items: ['Avial', 'Thoran', 'Melam', 'Kovakka Fry', 'Cabbage Thoran', 'Salad', 'Pickle', 'Buttermilk'] },
                nas_desserts: { extraPrice: 45, items: ['Palarappayasam', 'Fruit Salad', 'Ice Cream', 'Pudding'] },

                // --- INDIAN ---
                ni_mains: { extraPrice: 90, items: ['Butter Chicken', 'Paneer Butter Masala', 'Mutton Rogan Josh', 'Chicken Tikka Masala', 'Malai Kofta', 'Shahi Paneer', 'Kadhai Mushroom', 'Veg Jalfrezi'] },
                ni_dals: { extraPrice: 40, items: ['Dal Makhani', 'Dal Tadka', 'Dal Bukhara'] },
                ni_breads: { extraPrice: 30, items: ['Tandoori Roti', 'Butter Naan', 'Garlic Naan', 'Lachha Paratha', 'Stuffed Kulcha', 'Missi Roti'] },
                ni_rice: { extraPrice: 60, items: ['Jeera Rice', 'Veg Pulao', 'Chicken Biryani', 'Mutton Biryani', 'Zafrani Pulao'] },
                ni_desserts: { extraPrice: 50, items: ['Gulab Jamun', 'Rasmalai', 'Gajar Ka Halwa', 'Rasgulla', 'Kesari Phirni'] },
                ni_sides: { extraPrice: 25, items: ['Salad Bar', 'Mixed Raita', 'Boondi Raita', 'Assorted Papad', 'Mixed Pickle'] },

                // --- CHINESE ---
                chi_soups: { extraPrice: 40, items: ['Veg Sweet Corn Soup', 'Veg Manchow Soup', 'Hot & Sour Soup', 'Chicken Lemon Coriander Soup', 'Crab Meat Soup'] },
                chi_rice: { extraPrice: 50, items: ['Veg Fried Rice', 'Egg Fried Rice', 'Chicken Fried Rice', 'Schezwan Fried Rice', 'Burnt Garlic Rice'] },
                chi_noodles: { extraPrice: 50, items: ['Veg Hakka Noodles', 'Chicken Hakka Noodles', 'Singapore Meat Noodles', 'Chilli Garlic Noodles'] },
                chi_mains: { extraPrice: 100, items: ['Gobi Manchurian', 'Chilli Chicken', 'Dragon Chicken', 'Chicken Manchurian', 'Chilli Fish', 'Prawns in Black Bean Sauce'] },
                chi_starters: { extraPrice: 70, items: ['Spring Rolls', 'Honey Chilli Potato', 'Crispy Lamb', 'Dim Sums', 'Chicken Lollipop'] },
                chi_desserts: { extraPrice: 60, items: ['Darsaan with Ice Cream', 'Date Pancakes', 'Fried Ice Cream'] }
            }
        }
    },
    {
        id: 2,
        title: 'Photography & Videography',
        image: '/images/wedding.jpg',
        description: 'Capture every moment professionally.',
        type: 'photography',
        pricingType: 'base-plus-addons',
        price: 15000, // Base Day Rate
        customization: {
            // Flat Rate Sessions (Independent of "Days")
            sessions: [
                { name: 'Pre-wedding Shoot', price: 20000, description: 'Outdoor shoot, soft copy of photos, save the date videos and photos' },
                { name: 'Post-wedding Shoot', price: 20000, description: 'Creative shoot, Soft copy of photos and videos' },

            ],
            // Add-ons (Added to the Daily Rate or Fixed)
            addons: [
                { name: 'Drone Coverage', price: 5000, type: 'per-day', description: 'Aerial shots' },
                { name: 'Cinematic Film', price: 3000, type: 'fixed', description: '3-5 min highlight reel' }, // Reduced to 3000
                { name: 'Premium Album', price: 7000, type: 'fixed', description: 'Custom printed 50-page album' }
                // Removed Traditional Videography
            ]
        }
    },
    {
        id: 3,
        title: 'Emcee',
        image: '/images/formal-emcee.jpg',
        description: 'Professional hosts to entertain your guests.',
        type: 'emcee',
        pricingType: 'profile-based',
        price: 0, // Depends on selection
        customization: {
            tiers: [
                { id: 'junior', label: 'Junior Emcee', price: 5000, description: 'Basic hosting & announcements' },
                { id: 'senior', label: 'Senior Emcee', price: 12000, description: 'Interactive games & crowd engagement' },
                { id: 'celebrity', label: 'Celebrity/Influencer', price: 25000, description: 'Star power & professional anchoring' }
            ],
            profiles: [
                { name: 'Riya Jose', image: '/images/interactive-emcee.jpg', tier: 'senior', specialty: 'Interactive' },
                { name: 'Goutham Krishna', image: '/images/formal-emcee.jpg', tier: 'junior', specialty: 'Formal' },
                { name: 'Ann Mariya', image: '/images/gathering.jpg', tier: 'celebrity', specialty: 'Both' },
                { name: 'Arjun Das', image: '/images/formal-emcee.jpg', tier: 'junior', specialty: 'Formal' }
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
            flavors: [
                { name: 'Vanilla', price: 500, image: '/images/vanilla cake.jpg' },
                { name: 'Chocolate Truffle', price: 700, image: '/images/chocolate truffle cake.jpg' },
                { name: 'Red Velvet', price: 500, image: '/images/Red Velvet Cake.jpg' },
                { name: 'Butterscotch', price: 900, image: '/images/Butterscotch Cake.jpg' },
                { name: 'Blueberry', price: 800, image: '/images/blueberry cake.jpg' },
                { name: 'Exotic Fruit', price: 1000, image: '/images/birthday-party.jpg' }
            ],
            weights: ['1kg', '2kg', '3kg', '5kg+'],
            desserts: [
                { name: 'Cupcakes', price: 60, unit: 'per pc', image: '/images/cupcakes.jpg' },
                { name: 'Popsicles', price: 80, unit: 'per pc', image: '/images/popsicles.jpg' },
                { name: 'Donuts', price: 50, unit: 'per pc', image: '/images/donuts.jpg' },
                { name: 'Lollipops', price: 40, unit: 'per pc', image: '/images/lolipops.jpg' },
                { name: 'Slice Cakes', price: 90, unit: 'per pc', image: '/images/slice cakes.jpg' }
            ]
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

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        console.log('Clearing existing services...');
        await Service.deleteMany({});
        console.log('Seeding new services...');
        await Service.insertMany(servicesData);
        console.log('Services Seeded Successfully');
        process.exit();
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
