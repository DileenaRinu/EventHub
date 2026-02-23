const mongoose = require('mongoose');

const EventPackageSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // String ID (e.g., 'wedding')
    title: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true }
});

module.exports = mongoose.model('EventPackage', EventPackageSchema);
