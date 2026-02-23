const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Booking = require('./models/Booking');
const User = require('./models/User');
require('dotenv').config();

const API_URL = 'http://localhost:5000/api'; // Assuming default port

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MongoDB");

        // 1. Get User
        const user = await User.findOne();
        if (!user) { console.log("No user found"); process.exit(1); }
        console.log(`Using User: ${user.email} (${user._id})`);

        // 2. Generate Token
        const token = jwt.sign({ user: { id: user._id } }, process.env.JWT_SECRET, { expiresIn: '1h' });
        console.log("Generated Token");

        // 3. Find a Booking
        // Ideally one owned by this user or any booking if we test as admin/employee?
        // Let's assume the user is an employee or admin for simplicity, or just use their own booking.
        // Actually, updateBookingDetails splits role logic?
        // Let's find ANY booking.
        const booking = await Booking.findOne();
        if (!booking) { console.log("No booking found"); process.exit(1); }
        console.log(`Using Booking: ${booking._id}`);
        console.log(`Initial Cart Length (DB): ${booking.cart.length}`);

        if (booking.cart.length === 0) {
            console.log("Booking has no items. Adding dummy item via direct update first.");
            booking.cart.push({ service: "Test Service", price: 100 });
            await booking.save();
            console.log("Added dummy item.");
        }

        // 4. Call API to remove item
        // Let's remove the LAST item
        const newCart = booking.cart.slice(0, booking.cart.length - 1);
        console.log(`Attempting to update cart via API. New Length should be: ${newCart.length}`);

        const res = await fetch(`${API_URL}/bookings/${booking._id}/details`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'x-auth-token': token
            },
            body: JSON.stringify({
                cart: newCart
            })
        });

        if (res.ok) {
            const updatedBooking = await res.json();
            console.log("API Response OK.");
            console.log(`API Returned Cart Length: ${updatedBooking.cart.length}`);

            // 5. Verify DB persistence
            const refetched = await Booking.findById(booking._id);
            console.log(`DB Refetched Cart Length: ${refetched.cart.length}`);

            if (refetched.cart.length === newCart.length) {
                console.log("SUCCESS: API update persisted to DB.");
            } else {
                console.log("FAILURE: API returned success but DB not updated??");
            }
        } else {
            console.log(`API Error: ${res.status} ${res.statusText}`);
            const errText = await res.text();
            console.log("Error Body:", errText);
        }

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

run();
