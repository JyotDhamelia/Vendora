const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Admin middleware to protect admin routes
const admin = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('x-auth-token');

        // Check if no token
        if (!token) {
            return res.status(401).json({ error: 'No token, authorization denied' });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Add user from payload
        const user = await User.findById(decoded.user.id).select('-password');
        
        if (!user) {
            return res.status(401).json({ error: 'Token is not valid' });
        }

        // Check if user is admin
        if (!user.isAdmin) {
            return res.status(403).json({ error: 'Access denied. Admins only.' });
        }

        req.user = user;
        next();
    } catch (err) {
        console.error('Admin middleware error:', err);
        if (err.name === 'JsonWebTokenError') {
            return res.status(401).json({ error: 'Token is not valid' });
        } else if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token has expired' });
        }
        res.status(500).json({ error: 'Server error' });
    }
};

module.exports = admin;
