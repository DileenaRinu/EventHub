const mongoose = require('mongoose');

const PackageSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, required: true },
    services: [{ type: String }], // List of service names included
    features: [{ type: String }], // Highlighted features (optional, for bullet points)
    isPremium: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Package', PackageSchema);
