const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const auth = require('../middleware/auth');

// Get all packages
router.get('/', async (req, res) => {
    try {
        const packages = await Package.find().sort({ createdAt: -1 });
        res.json(packages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Create a new package (Admin only)
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, price, image, services, features } = req.body;

        const newPackage = new Package({
            title,
            description,
            price,
            image,
            services,
            features
        });

        const savedPackage = await newPackage.save();
        res.status(201).json(savedPackage);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update a package (Admin only)
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, description, price, image, services, features } = req.body;
        const updatedPackage = await Package.findByIdAndUpdate(req.params.id, {
            title, description, price, image, services, features
        }, { new: true });
        res.json(updatedPackage);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Delete a package (Admin only)
router.delete('/:id', auth, async (req, res) => {
    try {
        await Package.findByIdAndDelete(req.params.id);
        res.json({ message: 'Package deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
