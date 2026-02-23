const mongoose = require('mongoose');
const Booking = require('./models/Booking');
const User = require('./models/User');
require('dotenv').config();

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        // Find a booking with items in cart
        const booking = await Booking.findOne({ 'cart.0': { $exists: true } });

        if (!booking) {
            console.log("No booking with items found.");
            return;
        }

        console.log(`Found booking: ${booking._id}`);
        console.log(`Initial Cart Length: ${booking.cart.length}`);
        console.log("Initial Cart Item 0 Service:", booking.cart[0].service);

        if (booking.cart.length > 0) {
            // Remove first item
            const itemToRemove = booking.cart[0];
            const newCart = booking.cart.slice(1);

            console.log(`Updating cart. New Length should be: ${newCart.length}`);

            // Update
            booking.cart = newCart;
            const savedBooking = await booking.save();

            console.log("Saved.");

            // Re-fetch
            const refetched = await Booking.findById(booking._id);
            console.log(`Refetched Cart Length: ${refetched.cart.length}`);

            if (refetched.cart.length === newCart.length) {
                console.log("SUCCESS: Cart updated successfully.");
            } else {
                console.log("FAILURE: Cart did not update.");
            }

            // Restore (Optional, but good to not break data too much)
            // refetched.cart.push(itemToRemove);
            // await refetched.save();
            // console.log("Restored original item.");
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

run();
