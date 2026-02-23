const Booking = require('../models/Booking');

// Create a new booking
exports.createBooking = async (req, res) => {
    try {
        const { eventTitle, cart, date, venue, customerNotes, status } = req.body;

        const newBooking = new Booking({
            user: req.user.id, // From auth middleware
            eventTitle,
            cart,
            date: date || Date.now(),
            venue,
            customerNotes,
            status: status || 'BOOKED',
            totalAmount: cart.reduce((total, item) => total + (item.price || 0), 0)
        });

        const booking = await newBooking.save();
        res.json(booking);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

// Get bookings for a specific user
exports.getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.params.userId })
            .populate('employee', ['name', 'contactNumber'])
            .sort({ createdAt: -1 }); // Newest First
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
// Get all bookings (for employees/admin)
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate('user', ['name', 'email'])
            .populate('employee', ['name', 'contactNumber'])
            .sort({ createdAt: -1 }); // Newest First
        res.json(bookings);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Update Booking Status
exports.updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;
        let booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // BLOCK STATUS UPDATES FOR COMPLETED BOOKINGS
        if (booking.status === 'Completed') {
            return res.status(403).json({ msg: 'This booking is completed and its status cannot be changed.' });
        }

        // OWNERSHIP CHECK: Only assigned employee or admin can update status
        if (booking.employee && req.user.role === 'employee' && booking.employee.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'This booking is assigned to another employee. You cannot modify it.' });
        }

        // STRICT ENFORCEMENT for Completed status
        if (status === 'Completed') {
            if (req.user.role !== 'admin' && req.user.role !== 'employee') {
                return res.status(403).json({ msg: 'Only admins or assigned employees can mark a booking as Completed.' });
            }
            if (booking.status !== 'Approved' && booking.status !== 'FINAL_APPROVED') {
                return res.status(400).json({ msg: 'Booking must be Approved or Final Approved before it can be marked as Completed.' });
            }
        }

        if (booking.status !== status) {
            booking.changeLog.push({
                author: req.user.role === 'admin' ? 'Admin' : (req.user.role === 'employee' ? 'Employee' : 'Customer'),
                message: `Status changed from ${booking.status} to ${status}`,
                timestamp: new Date()
            });
            booking.status = status;
        }
        await booking.save();

        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Update Booking Details (Price, Notes, Cart, Employee, Date, Venue, Title)
exports.updateBookingDetails = async (req, res) => {
    try {
        const { totalAmount, employeeNotes, customerNotes, cart, employee, date, venue, eventTitle } = req.body;
        let booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // BLOCK ALL UPDATES FOR COMPLETED BOOKINGS
        if (booking.status === 'Completed') {
            return res.status(403).json({ msg: 'This booking is completed and closed for all edits.' });
        }

        // --- CUSTOMER LOGIC ---
        if (req.user.role === 'customer') {
            const { status: requestedStatus } = req.body;

            // Integrity Check: Allow only specific statuses for Customer modification
            // CUSTOMER_CONFIRMED (booking completed) is always allowed
            const allowedStates = ['Draft', 'BOOKED', 'EDIT_ALLOWED', 'PRICE_CONFIRMED', 'AWAITING_CUSTOMER_APPROVAL', 'CONFIRMED_BY_CUSTOMER'];
            if (!allowedStates.includes(booking.status) && requestedStatus !== 'CUSTOMER_CONFIRMED') {
                return res.status(403).json({ msg: `Action not allowed in status: ${booking.status}` });
            }

            // A. Handle Negotiation (Limit: 3)
            if (customerNotes && customerNotes.trim() !== "" && customerNotes !== booking.customerNotes) {
                if (booking.negotiationCount >= 3) {
                    return res.status(403).json({ msg: 'Maximum negotiation rounds (3) reached for this booking.' });
                }
                booking.customerNotes = customerNotes;
                booking.negotiationCount += 1;
                booking.changeLog.push({
                    author: 'Customer',
                    message: `Negotiation Round ${booking.negotiationCount}: ${customerNotes}`,
                    timestamp: new Date()
                });
            }

            // B. Handle Edit Request from PRICE_CONFIRMED
            if (booking.status === 'PRICE_CONFIRMED' && requestedStatus === 'EDIT_REQUESTED') {
                if (booking.editCount > 0) {
                    return res.status(400).json({ msg: 'One-time edit already used for this booking.' });
                }
                booking.status = 'EDIT_REQUESTED';
            }
            // C. Handle Actual Editing in EDIT_ALLOWED
            else if (booking.status === 'EDIT_ALLOWED') {
                if (cart !== undefined) {
                    // RATE PROTECTION: Ensure customer didn't modify unit prices
                    for (let i = 0; i < cart.length; i++) {
                        const originalItem = booking.cart.find(item => item && item.service === cart[i].service);
                        // If it's an existing service, lock the price to what was already there
                        // (Unless it was 0, in which case they can't set it anyway via UI)
                        if (originalItem && originalItem.price > 0) {
                            cart[i].price = originalItem.price;
                        }
                    }
                    booking.cart = cart;
                    booking.totalAmount = cart.reduce((total, item) => total + (item.price || 0), 0);
                }
                if (eventTitle !== undefined) booking.eventTitle = eventTitle;
                if (date !== undefined) booking.date = date;
                if (venue !== undefined) booking.venue = venue;

                booking.status = 'PENDING_REVIEW_AFTER_EDIT';
                booking.editCount += 1;
                booking.changeLog.push({ author: 'Customer', message: 'Applied customer edits to services (1-time edit used).', timestamp: new Date() });
            }
            // D. Handle Draft Activation
            else if (booking.status === 'Draft' && requestedStatus === 'BOOKED') {
                booking.status = 'BOOKED';
            }
            // D2. Handle "Booking Completed" from Customer — sets customerConfirmed flag
            else if (requestedStatus === 'CUSTOMER_CONFIRMED') {
                if (!booking.customerConfirmed) {
                    booking.customerConfirmed = true;
                    booking.changeLog.push({ author: 'Customer', message: 'Customer marked booking as completed.', timestamp: new Date() });
                }
            }
            // E. Initial Phase Updates
            else if (booking.status === 'BOOKED' || booking.status === 'Draft') {
                if (eventTitle !== undefined) booking.eventTitle = eventTitle;
                if (date !== undefined) booking.date = date;
                if (venue !== undefined) booking.venue = venue;
                if (cart !== undefined) {
                    booking.cart = cart;
                    booking.totalAmount = cart.reduce((total, item) => total + (item.price || 0), 0);
                }
            }
        }

        // --- EMPLOYEE LOGIC ---
        else {
            const { status: requestedStatus } = req.body;
            // OWNERSHIP CHECK
            if (booking.employee && req.user.role === 'employee' && booking.employee.toString() !== req.user.id) {
                return res.status(403).json({ msg: 'This booking is assigned to another employee.' });
            }

            // STRICT PERMISSION: Employees can ONLY edit the Emcee rate
            if (cart !== undefined) {
                // Check for unauthorized changes
                const isUnauthorizedChange = cart.some((newItem, idx) => {
                    const oldItem = booking.cart[idx];
                    if (!oldItem) return true; // Adding services is forbidden
                    if (newItem.service !== oldItem.service) return true; // Changing service type is forbidden

                    // If service is NOT Emcee, ANY change to customization or price is forbidden
                    if (!newItem.service.toLowerCase().includes('emcee')) {
                        return JSON.stringify(newItem.customization) !== JSON.stringify(oldItem.customization) ||
                            newItem.price !== oldItem.price;
                    }

                    // If service IS Emcee, customization must remain same, but price can change
                    return JSON.stringify(newItem.customization) !== JSON.stringify(oldItem.customization);
                }) || cart.length !== booking.cart.length; // Removing services is forbidden

                if (isUnauthorizedChange) {
                    return res.status(403).json({ msg: 'Employees are only permitted to edit the Emcee rate. No other service modifications allowed.' });
                }

                booking.cart = cart;
                booking.totalAmount = cart.reduce((total, item) => total + (item.price || 0), 0);
            }

            if (eventTitle !== undefined && req.user.role === 'admin') booking.eventTitle = eventTitle;
            if (date !== undefined && req.user.role === 'admin') booking.date = date;
            if (venue !== undefined && req.user.role === 'admin') booking.venue = venue;

            if (totalAmount !== undefined && (req.user.role === 'admin' || (cart && cart.length === booking.cart.length))) {
                // If the employee sent a totalAmount manually, ensure it matches the recalculation (or just trust it if it's an admin)
                booking.totalAmount = totalAmount;
            }

            // Status transitions handled by Employee
            if (requestedStatus && requestedStatus !== booking.status) {
                if (booking.status === 'EDIT_REQUESTED' && ['EDIT_ALLOWED', 'PRICE_CONFIRMED'].includes(requestedStatus)) {
                    booking.status = requestedStatus;
                }
                else if (booking.status === 'PENDING_REVIEW_AFTER_EDIT' && requestedStatus === 'FINAL_APPROVED') {
                    booking.status = 'FINAL_APPROVED';
                }
                // Employee "Booking Confirmed" — sets employeeConfirmed flag
                else if (requestedStatus === 'EMPLOYEE_CONFIRMED') {
                    if (!booking.employeeConfirmed) {
                        booking.employeeConfirmed = true;
                        booking.changeLog.push({ author: req.user.role === 'admin' ? 'Admin' : 'Employee', message: 'Employee confirmed the booking.', timestamp: new Date() });
                    }
                }
                // Keep existing FINAL_APPROVED transition for other cases
                else if (!['FINAL_APPROVED', 'Completed', 'Cancelled'].includes(booking.status) && requestedStatus === 'FINAL_APPROVED') {
                    booking.status = 'FINAL_APPROVED';
                    booking.changeLog.push({ author: req.user.role === 'admin' ? 'Admin' : 'Employee', message: 'Booking confirmed by team.', timestamp: new Date() });
                }
                else if (['BOOKED', 'Under Review'].includes(booking.status)) {
                    booking.status = 'AWAITING_CUSTOMER_APPROVAL';
                }
                else {
                    booking.status = requestedStatus;
                }
            } else if (cart !== undefined && ['BOOKED', 'Under Review'].includes(booking.status)) {
                booking.status = 'AWAITING_CUSTOMER_APPROVAL';
            }

            if (employeeNotes && employeeNotes.trim() !== "") {
                booking.employeeNotes = employeeNotes;
                booking.changeLog.push({ author: 'Employee', message: employeeNotes, timestamp: new Date() });
            }

            if (employee !== undefined && req.user.role === 'admin') booking.employee = employee;
        }

        await booking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Update Payment Status (Employee)
exports.updatePaymentStatus = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ msg: 'Only admins can mark payment as Finished.' });
        }
        const { paymentStatus } = req.body;
        let booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // Require both customer and employee confirmation before payment can be finalized
        if (paymentStatus === 'Finished' && (!booking.customerConfirmed || !booking.employeeConfirmed)) {
            return res.status(400).json({ msg: 'Both customer and employee must confirm the booking before payment can be finalized.' });
        }


        if (booking.paymentStatus !== paymentStatus) {
            booking.changeLog.push({
                author: 'Admin',
                message: `Payment Status updated from ${booking.paymentStatus || 'Pending'} to ${paymentStatus}`,
                timestamp: new Date()
            });
            booking.paymentStatus = paymentStatus;

            // If payment is finished, close the booking permanently
            if (paymentStatus === 'Finished') {
                booking.status = 'Completed';
                booking.changeLog.push({
                    author: 'System',
                    message: 'Booking closed permanently due to payment finalization.',
                    timestamp: new Date()
                });
            }
        }
        await booking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Assign Booking to Employee
exports.assignBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // Check if already assigned
        if (booking.employee) {
            if (booking.employee.toString() !== req.user.id) {
                return res.status(400).json({ msg: 'Booking already assigned to another employee' });
            }
        }

        // Assign/Reconfirm employee and set status
        booking.employee = req.user.id;
        booking.status = 'Under Review';

        // Log the acceptance in changeLog
        booking.changeLog.push({
            author: 'Employee',
            message: 'Booking accepted and is now Under Review.',
            timestamp: new Date()
        });

        await booking.save();

        const fullBooking = await Booking.findById(req.params.id)
            .populate('user', ['name', 'email'])
            .populate('employee', ['name', 'contactNumber']);

        res.json(fullBooking);
    } catch (err) {
        console.error('assignBooking error:', err);
        res.status(500).json({ msg: err.message || 'Server Error' });
    }
};

// Add Review to Booking
exports.addReview = async (req, res) => {
    try {
        const { rating, feedback } = req.body;
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ msg: 'Booking not found' });
        }

        // Verify user owns the booking
        if (booking.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        if (booking.status !== 'Completed') {
            return res.status(400).json({ msg: 'Can only review completed bookings' });
        }

        if (booking.isReviewed) {
            return res.status(400).json({ msg: 'Booking already reviewed' });
        }

        booking.review = {
            rating,
            feedback,
            createdAt: Date.now()
        };
        booking.isReviewed = true;

        await booking.save();
        res.json(booking);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Public Stats (Average Rating)
exports.getPublicStats = async (req, res) => {
    try {
        const reviews = await Booking.find({ isReviewed: true }).select('review');
        const total = reviews.length;

        if (total === 0) {
            return res.json({ averageRating: 0, totalReviews: 0 });
        }

        const sum = reviews.reduce((acc, curr) => acc + (curr.review.rating || 0), 0);
        const average = (sum / total).toFixed(1);

        res.json({ averageRating: parseFloat(average), totalReviews: total });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
