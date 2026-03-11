const express = require('express');
const router = express.Router();
const { sendEmail } = require('../services/emailService');

// @POST /api/email/send
// Send a custom email (Admin only)
router.post('/send', async (req, res) => {
    try {
        const { to, subject, text, html } = req.body;
        if (!to || !subject || !text) {
            return res.status(400).json({ message: 'Missing required fields: to, subject, text' });
        }

        await sendEmail(to, subject, text, html);
        res.status(200).json({ message: 'Email sent successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to send email', error: err.message });
    }
});

// @POST /api/email/test
// Send a test email to the configured user
router.post('/test', async (req, res) => {
    try {
        const to = process.env.SMTP_USER;
        const subject = 'EcoDecision AI - Test Email';
        const text = 'This is a test email from your EcoDecision AI Sustainability Platform.';
        const html = '<h1>EcoDecision AI</h1><p>This is a <strong>test email</strong> from your Sustainability Platform.</p>';

        await sendEmail(to, subject, text, html);
        res.status(200).json({ message: 'Test email sent successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Failed to send test email', error: err.message });
    }
});

module.exports = { emailRoutes: router };
