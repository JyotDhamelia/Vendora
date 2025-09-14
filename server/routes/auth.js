const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Debug logging for email configuration
console.log('Email Configuration:', {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS ? 'Password is set' : 'Password is missing'
});

// Configure nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify transporter configuration immediately
/*
transporter.verify((error, success) => {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});
*/

// Register route
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        console.log('Received registration request:', { name, email, role }); // Don't log password

        // Basic validation
        if (!password || password.length < 6) {
            return res.status(400).json({
                message: 'Password must be at least 6 characters long'
            });
        }

        if (!/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/.test(password)) {
            return res.status(400).json({
                message: 'Password must contain at least one letter and one number'
            });
        }

        // Check if user already exists
        let user = await User.findOne({ email });
        console.log('Existing user check:', user ? 'User exists' : 'User does not exist');

        if (user) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create new user
        user = new User({
            name,
            email,
            password,
            role
        });

        console.log('Attempting to save user...');
        await user.save();
        console.log('User saved successfully');

        // Create token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '365d' }
        );

        res.status(201).json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error('Registration error details:', error);
        if (error.name === 'ValidationError') {
            // Get the first validation error message
            const message = Object.values(error.errors)[0].message;
            return res.status(400).json({ message });
        }
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Login route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt for email:', email);

        // Check if user exists
        const user = await User.findOne({ email });
        console.log('User found:', user ? 'Yes' : 'No');

        if (!user) {
            console.log('User not found with email:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password using the model's method
        const isMatch = await user.comparePassword(password);
        console.log('Password match:', isMatch ? 'Yes' : 'No');

        if (!isMatch) {
            console.log('Password does not match for user:', email);
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Create token
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '365d' }
        );

        console.log('Login successful for user:', email);

        res.json({
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                createdAt: user.createdAt
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error: ' + error.message });
    }
});

// Forgot password route
router.post('/forgot-password', async (req, res) => {
    try {
        console.log('Received forgot password request for email:', req.body.email);
        const { email } = req.body;

        // Check if email exists
        const user = await User.findOne({ email });
        console.log('User found:', user ? 'Yes' : 'No');

        if (!user) {
            console.log('User not found for email:', email);
            return res.status(404).json({ message: 'User not found' });
        }

        // Generate a 6-digit confirmation code
        const confirmationCode = Math.floor(100000 + Math.random() * 900000).toString();
        console.log('Generated confirmation code for user');

        try {
            // Update only the reset token fields
            await User.findByIdAndUpdate(user._id, {
                resetPasswordToken: confirmationCode,
                resetPasswordExpire: Date.now() + 10 * 60 * 1000 // 10 minutes
            });
            console.log('Updated user with reset token');

            // Send email with confirmation code
            const mailOptions = {
                from: `"Vendora" <${process.env.EMAIL_USER}>`,
                to: user.email,
                subject: 'Password Reset Confirmation Code',
                html: `
                    <h1>Password Reset Request</h1>
                    <p>Your confirmation code is: <strong>${confirmationCode}</strong></p>
                    <p>This code will expire in 10 minutes.</p>
                    <p>If you didn't request this, please ignore this email.</p>
                `
            };

            console.log('Attempting to send email...');
            // Check if we're in test mode to avoid actual email sending
            if (process.env.NODE_ENV === 'test') {
                console.log('Test mode: Simulating email send');
                // In test mode, just proceed as if it worked
            } else {
                await transporter.sendMail(mailOptions);
            }
            console.log('Email sent successfully');

            res.json({ message: 'Confirmation code sent to email' });
        } catch (updateError) {
            console.error('Error during update or email sending:', updateError);
            // If there was an error, clean up any partial changes
            try {
                await User.findByIdAndUpdate(user._id, {
                    $unset: {
                        resetPasswordToken: 1,
                        resetPasswordExpire: 1
                    }
                });
            } catch (cleanupError) {
                console.error('Error during cleanup:', cleanupError);
            }
            throw updateError;
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        // Send a more detailed error message
        res.status(500).json({
            message: 'Server error',
            details: error.message,
            code: error.code
        });
    }
});

// Verify reset code route
router.post('/verify-reset-code', async (req, res) => {
    try {
        const { email, code } = req.body;
        const user = await User.findOne({
            email,
            resetPasswordToken: code,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired confirmation code' });
        }

        res.json({ message: 'Code verified successfully' });
    } catch (error) {
        console.error('Verify code error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

// Reset password route
router.post('/reset-password', async (req, res) => {
    try {
        const { email, code, password } = req.body;
        const user = await User.findOne({
            email,
            resetPasswordToken: code,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired confirmation code' });
        }

        // Update password
        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();
        res.json({ message: 'Password reset successful' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router; 