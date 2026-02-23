const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');

// @route   POST api/bookings
// @desc    Create a booking
// @access  Private
router.post('/', auth, bookingController.createBooking);

// @route   GET api/bookings/user/:userId
// @desc    Get all bookings for user
// @access  Private
router.get('/user/:userId', auth, bookingController.getUserBookings);

// @route   GET api/bookings
// @desc    Get all bookings
// @access  Private (Employee/Admin)
router.get('/', auth, bookingController.getAllBookings);

// @route   PUT api/bookings/:id/status
// @desc    Update booking status
// @access  Private
router.put('/:id/status', auth, bookingController.updateBookingStatus);

// @route   PUT api/bookings/:id/details
// @desc    Update booking details (nego)
// @access  Private
router.put('/:id/details', auth, bookingController.updateBookingDetails);

// @route   PUT api/bookings/:id/assign
// @desc    Assign booking to employee
// @access  Private (Employee)
router.put('/:id/assign', auth, bookingController.assignBooking);

// @route   PUT api/bookings/:id/payment-status
// @desc    Update payment status
// @access  Private (Employee/Admin)
router.put('/:id/payment-status', auth, bookingController.updatePaymentStatus);

// @route   POST api/bookings/:id/review
// @desc    Add review to booking
// @access  Private
router.post('/:id/review', auth, bookingController.addReview);

// @route   GET api/bookings/public/stats
// @desc    Get public stats (ratings)
// @access  Public
router.get('/public/stats', bookingController.getPublicStats);

module.exports = router;
