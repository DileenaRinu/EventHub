const mongoose = require('mongoose');

const ServiceSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true }, // Keeping original ID for compatibility
    title: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    type: { type: String, required: true },
    pricingType: { type: String }, // 'per-plate', 'per-day', 'fixed', 'variable'
    price: { type: Number, default: 0 },
    customization: {
        type: mongoose.Schema.Types.Mixed, // Storing flexible structure
        default: {}
    }
});

module.exports = mongoose.model('Service', ServiceSchema);
