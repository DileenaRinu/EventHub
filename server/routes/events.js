const express = require('express');
const router = express.Router();
const EventPackage = require('../models/EventPackage');
const auth = require('../middleware/auth');

// Get all events
router.get('/', async (req, res) => {
    try {
        const events = await EventPackage.find();
        res.json(events);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update an event (Employee/Admin)
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, description, image } = req.body;
        const updatedEvent = await EventPackage.findOneAndUpdate(
            { id: req.params.id },
            { title, description, image },
            { new: true }
        );
        res.json(updatedEvent);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;
