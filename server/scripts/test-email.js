const nodemailer = require('nodemailer');
require('dotenv').config();

console.log('Starting email test...');
console.log('Email Configuration:', {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS ? 'Password is set' : 'Password is missing'
});

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Test connection
transporter.verify((error, success) => {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('Email server connection successful! Server is ready to send messages');

        // Send a test email
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Send to self for testing
            subject: 'Vendora Email Test',
            html: '<h1>Email Test</h1><p>This is a test email from Vendora application.</p>'
        };

        transporter.sendMail(mailOptions, (err, info) => {
            if (err) {
                console.error('Error sending test email:', err);
            } else {
                console.log('Test email sent successfully:', info.response);
            }
        });
    }
}); 