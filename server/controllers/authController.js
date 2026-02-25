const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register User
// Register User
exports.register = async (req, res) => {
    try {
        const { name, email, password, role, contactNumber, age, aadhaarNumber } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create new user
        user = new User({
            name,
            email,
            password: hashedPassword,
            role: role || 'customer',
            contactNumber,
            age,
            aadhaarNumber,
            passportImage,
            isApproved: role === 'employee' ? false : true // Explicit logic
        });

        await user.save();

        // Generate Payload for Auto-Login
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        // Sign Token
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret123',
            { expiresIn: '7d' },
            (err, token) => {
                if (err) throw err;
                res.status(201).json({
                    token,
                    user: { id: user.id, name: user.name, role: user.role, email: user.email, isApproved: user.isApproved },
                    message: role === 'employee'
                        ? 'Registration successful. Waiting for Admin approval.'
                        : 'Registration successful.'
                });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Login User
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check user
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        // Validate Password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }

        // Check Approval (For Employees)
        if (user.role === 'employee' && !user.isApproved) {
            return res.status(403).json({ message: 'Account pending approval from Admin.' });
        }

        // Generate Payload
        const payload = {
            user: {
                id: user.id,
                role: user.role
            }
        };

        // Sign Token
        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'secret123', // Fallback for dev
            { expiresIn: '7d' },
            (err, token) => {
                if (err) throw err;
                res.json({
                    token,
                    user: {
                        id: user.id,
                        name: user.name,
                        role: user.role,
                        email: user.email,
                        isApproved: user.isApproved
                    }
                });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Seed Admin (Called on server start)
exports.seedAdmin = async () => {
    try {
        const adminEmail = 'admin@eventhub.com';
        let admin = await User.findOne({ email: adminEmail });

        if (!admin) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('admin123', salt);

            admin = new User({
                name: 'System Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin',
                contactNumber: '0000000000',
                isApproved: true
            });

            await admin.save();
            console.log('Admin Account Seeded: admin@eventhub.com / admin123');
        } else {
            console.log('Admin Account Exists');
        }
    } catch (err) {
        console.error('Admin Seeding Error:', err);
    }
};

// Get All Users (Admin Only)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password'); // Exclude password
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Approve User (Admin Only)
exports.approveUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.isApproved = true;
        await user.save();

        res.json({ message: 'User approved successfully', user });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Delete User (Admin Only)
// Get Single User (For Refetching Status)
// Delete User (Admin Only)
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Single User (For Refetching Status)
exports.getUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
// Update User Status (Employee)
exports.updateStatus = async (req, res) => {
    try {
        const { status } = req.body;
        // Basic validation
        if (!['Available', 'Busy', 'Off Duty'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Authorization check (optional: ensure user matches token)
        if (req.user.id !== user.id && req.user.role !== 'admin') {
            return res.status(401).json({ message: 'Not authorized' });
        }

        user.status = status;
        await user.save();

        res.json({ message: 'Status updated', status: user.status });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

module.exports = exports;
