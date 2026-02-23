const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const uri = process.env.MONGO_URI;
console.log("Attempting to connect to:", uri.replace(/:([^@]+)@/, ':****@')); // Hide password in logs

mongoose.connect(uri)
    .then(async () => {
        console.log("Successfully connected to MongoDB!");

        // 1. Check Database Name
        console.log("Connected to database:", mongoose.connection.name);

        // 2. Count Users
        const count = await User.countDocuments();
        console.log(`Total Users in '${mongoose.connection.name}':`, count);

        // 3. Search for specific user
        const specificUser = await User.findOne({ email: 'donksaji@gmail.com' });
        if (specificUser) {
            console.log("FOUND USER: donksaji@gmail.com");
            console.log("User Role:", specificUser.role);
            console.log("User ID:", specificUser._id);
        } else {
            console.log("USER NOT FOUND: donksaji@gmail.com");
        }

        // 4. List a few users to see what's there
        const allUsers = await User.find().limit(3).select('name email');
        console.log("Sample Users:", allUsers);

        mongoose.connection.close();
    })
    .catch(err => {
        console.error("Connection Error:", err);
    });
