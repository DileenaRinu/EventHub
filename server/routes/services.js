const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const auth = require('../middleware/auth');

// Get all services
router.get('/', async (req, res) => {
    try {
        const services = await Service.find().sort({ id: 1 });
        res.json(services);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update a service (Employee/Admin)
// Loosening auth for now to ensure employees can edit. Ideally checks role.
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, description, image, customization, price, pricingType } = req.body;
        const updatedService = await Service.findOneAndUpdate(
            { id: req.params.id }, // Find by custom ID
            { title, description, image, customization, price, pricingType },
            { new: true }
        );
        res.json(updatedService);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Create a new service (Employee/Admin)
router.post('/', auth, async (req, res) => {
    try {
        const { title, description, image, type, customization, price, pricingType } = req.body;

        // Generate new ID (simple auto-increment)
        // Find highest ID
        const services = await Service.find().sort({ id: -1 }).limit(1);
        const newId = services.length > 0 ? services[0].id + 1 : 1;

        const newService = new Service({
            id: newId,
            title,
            description,
            image,
            type,
            customization,
            price,
            pricingType
        });

        const savedService = await newService.save();
        res.status(201).json(savedService);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
