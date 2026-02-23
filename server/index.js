const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const { seedAdmin } = require('./controllers/authController');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

console.log("DEBUG: Loading MONGO_URI...");
console.log("DEBUG: MONGO_URI length:", process.env.MONGO_URI ? process.env.MONGO_URI.length : "undefined");
// Do not print the full URI for security/logs, but print the part after @ to check host
if (process.env.MONGO_URI) {
    const parts = process.env.MONGO_URI.split('@');
    if (parts.length > 1) console.log("DEBUG: Target Host:", parts[1]);
    const authPart = parts[0].split('//')[1];
    if (authPart) console.log("DEBUG: User provided:", authPart.split(':')[0]);
}

// Middleware
app.use(express.json());
app.use(cors());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/services', require('./routes/services'));
app.use('/api/events', require('./routes/events'));
app.use('/api/packages', require('./routes/packages'));
app.use('/api/upload', require('./routes/upload')); // File Upload Route

// Serve Static Images from Client Public Folder
const path = require('path');
app.use('/images', express.static(path.join(__dirname, '../client/public/images')));

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('MongoDB Connected');
        await seedAdmin(); // Seed Admin on connect
    })
    .catch(err => console.log(err));

app.get('/', (req, res) => {
    res.send('EventHub API is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
