const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        console.log('Auth middleware called');

        // Check for token in both Authorization and x-auth-token headers
        let token = req.header('Authorization');

        // Handle different token formats: "Bearer <token>" or just "<token>"
        if (token) {
            if (token.startsWith('Bearer ')) {
                token = token.replace('Bearer ', '');
            }
            console.log('Token found in Authorization header');
        } else {
            // If no token in Authorization header, check x-auth-token
            token = req.header('x-auth-token');
            if (token) {
                console.log('Token found in x-auth-token header');
            }
        }

        if (!token) {
            console.log('No token found in request');
            return res.status(401).json({ message: 'No authentication token, access denied' });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            console.log('Token verified, userId:', decoded.userId);

            const user = await User.findById(decoded.userId);
            if (!user) {
                console.log('User not found with id:', decoded.userId);
                return res.status(401).json({ message: 'User not found, access denied' });
            }

            req.user = {
                userId: user._id.toString(),
                id: user._id.toString(),
                _id: user._id.toString(),
                email: user.email,
                role: user.role,
                name: user.name
            };

            console.log('User authenticated:', req.user.email, 'Role:', req.user.role);
            console.log('User IDs:', {
                userId: req.user.userId,
                id: req.user.id,
                _id: req.user._id
            });
            next();
        } catch (tokenError) {
            console.error('Token verification error:', tokenError.message);
            return res.status(401).json({ message: 'Token is invalid or expired' });
        }
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ message: 'Server error in authentication middleware' });
    }
};

module.exports = auth; 