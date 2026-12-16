import { Request, Response } from 'express';
import nodemailer from 'nodemailer';

export const sendContactEmail = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, subject, message, to } = req.body as {
      name: string;
      email: string;
      subject: string;
      message: string;
      to?: string;
    };

    const transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const emailContent = `
      <h3>New Contact Form Submission</h3>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong></p>
      <p>${message}</p>
    `;

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: to || process.env.EMAIL_RECIPIENT || 'support@vendora.in',
      subject: `Vendora Contact: ${subject}`,
      html: emailContent,
      replyTo: email
    });

    res.status(200).json({
      success: true,
      message: 'Email sent successfully',
      messageId: info.messageId
    });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send email. Please try again.'
    });
  }
};
