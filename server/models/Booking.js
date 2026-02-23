const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    eventTitle: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true // User must select a date
    },
    venue: {
        type: String,
        required: true // User must provide a venue
    },
    status: {
        type: String,
        enum: ['Draft', 'BOOKED', 'Under Review', 'Quote Sent', 'AWAITING_CUSTOMER_APPROVAL', 'PRICE_CONFIRMED', 'EDIT_REQUESTED', 'EDIT_ALLOWED', 'PENDING_REVIEW_AFTER_EDIT', 'CONFIRMED_BY_CUSTOMER', 'FINAL_APPROVED', 'Cancelled', 'Completed'],
        default: 'BOOKED'
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Finished'],
        default: 'Pending'
    },
    customerConfirmed: {
        type: Boolean,
        default: false
    },
    employeeConfirmed: {
        type: Boolean,
        default: false
    },
    editCount: {
        type: Number,
        default: 0
    },
    negotiationCount: {
        type: Number,
        default: 0
    },
    cart: [
        {
            service: String,
            // Store flexible data for customization (cuisine, flavor, etc.)
            customization: mongoose.Schema.Types.Mixed,
            details: mongoose.Schema.Types.Mixed,
            price: Number
        }
    ],
    totalAmount: {
        type: Number,
        default: 0
    },
    employeeNotes: {
        type: String,
        default: ''
    },
    customerNotes: {
        type: String,
        default: ''
    },
    changeLog: [
        {
            author: String, // 'Customer' or 'Employee'
            message: String,
            timestamp: { type: Date, default: Date.now }
        }
    ],
    review: {
        rating: { type: Number, min: 1, max: 5 },
        feedback: String,
        createdAt: { type: Date }
    },
    isReviewed: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
