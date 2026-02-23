const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', authController.register);

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', authController.login);

// @route   GET api/auth/users
// @desc    Get all users (Admin use)
// @access  Public (Protected in future)
router.get('/users', authController.getAllUsers);

// @route   PUT api/auth/approve/:id
// @desc    Approve a user (Admin use)
// @access  Public (Protected in future)
router.put('/approve/:id', authController.approveUser);

// @route   DELETE api/auth/users/:id
// @desc    Delete a user
// @access  Public (Protected in future)
router.delete('/users/:id', authController.deleteUser);
router.get('/user/:id', authController.getUser);
router.put('/user/:id/status', require('../middleware/auth'), authController.updateStatus);

module.exports = router;
