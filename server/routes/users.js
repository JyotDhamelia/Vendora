const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Validation functions
const isValidPhone = (phone) => {
    return /^\d{10}$/.test(phone);
};

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidName = (name) => {
    return /^[a-zA-Z\s]{2,50}$/.test(name);
};

// Test route
router.get('/test', (req, res) => {
    res.json({ message: 'Users route is working' });
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
    try {
        console.log('Profile update request received:', {
            body: req.body,
            userId: req.user.userId
        });

        const { name, phone, address, secondaryEmail } = req.body;

        // Find user by ID
        const user = await User.findById(req.user.userId);
        if (!user) {
            console.log('User not found:', req.user.userId);
            return res.status(404).json({ message: 'User not found' });
        }

        console.log('Found user:', {
            id: user._id,
            name: user.name,
            email: user.email
        });

        // Validate name
        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Name is required' });
        }

        if (!isValidName(name.trim())) {
            return res.status(400).json({
                message: 'Name must be between 2 and 50 characters and contain only letters and spaces'
            });
        }

        // Create updates object with required field
        const updates = {
            name: name.trim()
        };

        // Handle optional fields - only add to updates if they have a value
        if (phone !== undefined) {
            if (phone.trim()) {
                if (!isValidPhone(phone.trim())) {
                    return res.status(400).json({
                        message: 'Phone number must be exactly 10 digits'
                    });
                }
                updates.phone = phone.trim();
            } else {
                updates.phone = null;
            }
        }

        if (address !== undefined) {
            if (address.trim()) {
                if (address.trim().length < 5 || address.trim().length > 200) {
                    return res.status(400).json({
                        message: 'Address must be between 5 and 200 characters'
                    });
                }
                if (!user.address) user.address = {};
                updates['address.street'] = address.trim();
            } else {
                updates['address.street'] = null;
            }
        }

        if (secondaryEmail !== undefined) {
            if (secondaryEmail.trim()) {
                if (!isValidEmail(secondaryEmail.trim())) {
                    return res.status(400).json({
                        message: 'Invalid secondary email format'
                    });
                }
                // Check if secondary email is same as primary email
                if (secondaryEmail.trim().toLowerCase() === user.email.toLowerCase()) {
                    return res.status(400).json({
                        message: 'Secondary email cannot be the same as your primary email'
                    });
                }
                updates.secondaryEmail = secondaryEmail.trim().toLowerCase();
            } else {
                updates.secondaryEmail = null;
            }
        }

        console.log('Applying updates:', updates);

        // Update user with the changes
        const updatedUser = await User.findByIdAndUpdate(
            req.user.userId,
            { $set: updates },
            { new: true, runValidators: true }
        );

        console.log('User updated successfully:', {
            id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email
        });

        // Return updated user data
        res.json({
            id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            phone: updatedUser.phone || '',
            address: updatedUser.address || {},
            secondaryEmail: updatedUser.secondaryEmail || '',
            createdAt: updatedUser.createdAt
        });
    } catch (error) {
        console.error('Profile update error:', {
            error: error.message,
            stack: error.stack
        });
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Error updating profile' });
    }
});

module.exports = router; 