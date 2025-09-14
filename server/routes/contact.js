const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { body, validationResult } = require('express-validator');

// @route   POST /api/contact
// @desc    Send a contact form message
// @access  Public
router.post(
  '/',
  [
    body('name', 'Name is required').not().isEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('subject', 'Subject is required').not().isEmpty(),
    body('message', 'Message is required').not().isEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, subject, message } = req.body;

    try {
      // Create a test account (for development only)
      // In production, use a real email service
      let testAccount = await nodemailer.createTestAccount();

      // Create reusable transporter object using the default SMTP transport
      let transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: testAccount.user, // generated ethereal user
          pass: testAccount.pass, // generated ethereal password
        },
      });

      // In production, you would use something like:
      /*
      let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      */

      // Send mail with defined transport object
      let info = await transporter.sendMail({
        from: `"${name}" <${email}>`,
        to: process.env.ADMIN_EMAIL || 'admin@example.com',
        subject: `Contact Form: ${subject}`,
        text: message,
        html: `
          <h2>New Contact Form Submission</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
        `,
      });

      console.log('Message sent: %s', info.messageId);
      // Preview only available when sending through an Ethereal account
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));

      // Send confirmation email to the user
      await transporter.sendMail({
        from: '"Vendora Support" <noreply@vendora.com>',
        to: email,
        subject: 'We\'ve received your message',
        html: `
          <h2>Thank you for contacting us, ${name}!</h2>
          <p>We've received your message and will get back to you as soon as possible.</p>
          <p><strong>Your message:</strong></p>
          <p>${message.replace(/\n/g, '<br>')}</p>
          <p>Best regards,<br>The Vendora Team</p>
        `,
      });

      res.json({ msg: 'Message sent successfully' });
    } catch (err) {
      console.error('Error sending email:', err);
      res.status(500).json({ error: 'Server error' });
    }
  }
);

// @route   GET /api/contact/test
// @desc    Test contact route
// @access  Public
router.get('/test', (req, res) => {
  res.json({ msg: 'Contact route works' });
});

module.exports = router;
