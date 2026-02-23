const mongoose = require('mongoose');
const Booking = require('./models/Booking');
const User = require('./models/User');
require('dotenv').config();

const testBooking = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        const user = await User.findOne();
        if (!user) {
            console.log("No user found to test with.");
            return;
        }

        const sampleCart = [
            {
                service: "Photography & Videography",
                price: 50000,
                customization: {
                    days: 1,
                    selectedEvents: ["Marriage"],
                    sessions: ["Pre wedding Shoot"],
                    addons: ["Drone Coverage", "Cinematic Film", "Premium Album"]
                }
            },
            {
                service: "Cake",
                price: 1720,
                customization: {
                    flavor: "Vanilla",
                    weight: "1kg",
                    desserts: { "Popsicles": 6, "Lollipops": 6 }
                }
            }
        ];

        const newBooking = new Booking({
            user: user._id,
            eventTitle: "Wedding",
            cart: sampleCart,
            date: "2026-03-25",
            venue: "Test Venue",
            totalAmount: sampleCart.reduce((total, item) => total + (item.price || 0), 0)
        });

        console.log("Attempting to save booking...");
        const booking = await newBooking.save();
        console.log("SUCCESS: Booking saved.", booking._id);

    } catch (err) {
        console.error("FAILURE: Error saving booking:");
        console.error(err);
    } finally {
        await mongoose.disconnect();
        process.exit();
    }
};

testBooking();
