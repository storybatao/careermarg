import nodemailer from 'nodemailer';

// Create a transporter object using the 'gmail' service
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'adhyamika@gmail.com',
        pass: 'tqabgejkhqigdnbq',
    },
});

/**
 * Sends an email using the pre-configured transporter.
 * @param {string} to - The recipient's email address.
 * @param {string} subject - The subject of the email.
 * @param {string} html - The HTML body of the email.
 * @param {Array} [attachments] - Optional array of attachment objects for nodemailer.
 */
const sendEmail = async (to, subject, html, attachments = []) => {
    try {
        const mailOptions = {
            from: `"CareerMarg" <adhyamika@gmail.com>`, // sender address
            to: to, // list of receivers
            subject: subject, // Subject line
            html: html, // html body
            attachments: attachments, // This line enables sending attachments
        };

        const info = await transporter.sendMail(mailOptions);

        console.log(`✅ Email sent successfully to ${to}. Message ID: ${info.messageId}`);
    } catch (error) {
        console.error(`🔴 Error sending email to ${to}:`, error);
        throw new Error('Failed to send email.');
    }
};

export default sendEmail;