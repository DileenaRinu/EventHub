const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['customer', 'employee', 'admin'],
        default: 'customer'
    },
    contactNumber: {
        type: String,
        required: true
    },
    // Employee Specific Fields
    age: {
        type: Number
    },
    aadhaarNumber: {
        type: String
    },
    passportImage: {
        type: String // URL or Path to image
    },
    isApproved: {
        type: Boolean,
        default: function () {
            return this.role === 'customer'; // Customers auto-approved, Employees need approval
        }
    },
    status: {
        type: String,
        enum: ['Available', 'Busy', 'Off Duty'],
        default: 'Available'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);
