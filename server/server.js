const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const compression = require('compression');

dotenv.config();
dotenv.config({ path: path.join(__dirname, 'stripe.env') });

console.log('Environment Variables Loaded:', {
    emailUser: process.env.EMAIL_USER,
    emailPass: process.env.EMAIL_PASS ? 'Password is set' : 'Password is missing',
    nodeEnv: process.env.NODE_ENV,
    stripeKey: process.env.STRIPE_SECRET_KEY ? 'Stripe key is set' : 'Stripe key is missing'
});

require('./models/User');
require('./models/Shop');
require('./models/Product');
require('./models/Cart');
require('./models/Order');
const authRoutes = require('./routes/auth');
const cartRoutes = require('./routes/cart');
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');
const shopRoutes = require('./routes/shops');
const paymentRoutes = require('./routes/payment');
const orderRoutes = require('./routes/order');
const categoryRoutes = require('./routes/categories');
const searchRoutes = require('./routes/search');
const contactRoutes = require('./routes/contact');

connectDB();

const app = express();

app.use(compression());
app.use(cors());


app.use((req, res, next) => {
    if (req.originalUrl === '/api/payment/webhook') {
        next(); // Skip parsing for webhook route
    } else {
        express.json()(req, res, next);
    }
});

app.use(express.urlencoded({ extended: true }));


if (process.env.NODE_ENV !== 'production') {
    app.use((req, res, next) => {
        console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
        next();
    });
}


const uploadsDir = path.join(__dirname, 'uploads');
const shopsUploadsDir = path.join(uploadsDir, 'shops');

try {
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
        console.log('Created uploads directory');
    }
    if (!fs.existsSync(shopsUploadsDir)) {
        fs.mkdirSync(shopsUploadsDir, { recursive: true });
        console.log('Created shops uploads directory');
    }
} catch (error) {
    console.error('Error creating upload directories:', error);
}

const setCache = function (req, res, next) {
    const period = 60 * 60 * 24;


    if (req.method === 'GET') {
        const fileExtension = path.extname(req.url);
        if (['.jpg', '.jpeg', '.png', '.gif', '.svg', '.webp'].includes(fileExtension)) {
            res.set('Cache-Control', `public, max-age=${period}`);
        }
    }
    next();
};

app.use(setCache);
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    maxAge: 86400000 // 1 day cache
}));


app.use('/api/home', require('./routes/homeRoutes'));
app.use('/api/auth', authRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/contact', contactRoutes);


app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Vendora API' });
});


app.use((err, req, res, next) => {
    console.error('Global error handler:', err);
    if (err instanceof multer.MulterError) {
        return res.status(400).json({
            message: 'File upload error',
            error: err.message
        });
    }
    res.status(500).json({
        message: 'Internal server error',
        error: err.message
    });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
}); 