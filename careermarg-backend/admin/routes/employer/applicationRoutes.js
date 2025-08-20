import express from 'express';
import Application from '../../models/Application.js';
import EmailTemplate from '../../models/EmailTemplate.js';
import sendEmail from '../../utils/emailService.js';

const router = express.Router();

// --- Helper functions for email formatting ---
// It's good practice to keep these helpers here if they are only used for application-related emails.
// Alternatively, they could be moved to a shared utils file.
const formatEmailBody = (rawText) => {
    const paragraphs = rawText.replace(/\r\n/g, '\n').split('\n').filter(Boolean);
    return paragraphs.map(p => `<p style="margin-bottom: 1em;">${p}</p>`).join('');
};

const getEmailWrapper = (subject, content) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: 'Arial', sans-serif; background-color: #f4f4f4; margin: 0; padding: 0; }
        .email-container { max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.05); }
        .header { background-color: #3b82f6; color: #ffffff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; line-height: 1.6; color: #333333; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #888888; border-top: 1px solid #eeeeee; margin-top: 20px; }
        .button { display: inline-block; padding: 10px 20px; margin-top: 15px; background-color: #3b82f6; color: #ffffff; text-decoration: none; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h2>CareerMarg</h2>
        </div>
        <div class="content">
            ${content}
        </div>
        <div class="footer">
            <p>This email was sent by the CareerMarg platform.</p>
        </div>
    </div>
</body>
</html>
    `;
};
// --- End of Helper functions ---


// GET all applications for an employer (across all jobs)
// Original Path: GET /applications
router.get('/', async (req, res) => {
    try {
        const employerId = req.employer._id;
        // The original file had a query for `employer: employerId` on Application model.
        // Assuming the Application schema has an `employer` field.
        const applications = await Application.find({ employer: employerId })
            .populate('job', 'jobTitle')
            .sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        console.error('Error fetching all applications for employer:', error);
        res.status(500).json({ message: 'Server error while fetching applications.' });
    }
});

// PUT to update a single application's status
// Original Path: PUT /applications/:applicationId/status
router.put('/:applicationId/status', async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;
        const employerId = req.employer._id;

        const validStatuses = ['Applied', 'Viewed', 'Shortlisted', 'Interviewing', 'Offered', 'Hired', 'Rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ message: 'Invalid status value.' });
        }

        const application = await Application.findById(applicationId).populate({
            path: 'job',
            select: 'jobTitle employer',
            populate: {
                path: 'employer',
                select: 'companyName'
            }
        });
        
        if (!application || !application.job || !application.job.employer) {
            return res.status(404).json({ message: 'Application or associated job/employer not found.' });
        }

        if (application.job.employer._id.toString() !== employerId.toString()) {
            return res.status(403).json({ message: 'You are not authorized to update this application.' });
        }

        application.status = status;
        await application.save();
        let subject = '';
        let body = '';
        const jobTitle = application.job.jobTitle;
        const companyName = application.job.employer.companyName;

        switch (status) {
            case 'Viewed':
                subject = `Your Application for ${jobTitle} has been reviewed`;
                body = `<p>Dear ${application.fullName},</p><p>This is a quick update to let you know that our team at <strong>${companyName}</strong> has reviewed your application for the <strong>${jobTitle}</strong> position.</p><p>We are currently considering all candidates and will be in touch with the next steps. Thank you for your patience and your interest in joining our team.</p>`;
                break;
            case 'Shortlisted':
                subject = `An Update on Your Application for ${jobTitle} at ${companyName}`;
                body = `<p>Dear ${application.fullName},</p><p>Great news! We were very impressed with your application for the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong>, and we are pleased to inform you that you have been shortlisted for the next stage of our selection process.</p><p>Please keep an eye on your inbox for further details regarding an interview or next steps. We look forward to the possibility of speaking with you soon.</p>`;
                break;
            case 'Interviewing':
                // No email is sent automatically, as this is usually followed by a manual interview schedule action.
                subject = ``;
                body = ``;
                break;
            case 'Offered':
                subject = `Job Offer for the ${jobTitle} position at ${companyName}`;
                body = `<p>Dear ${application.fullName},</p><p>Congratulations! Following a successful interview process, we are thrilled to formally offer you the position of <strong>${jobTitle}</strong> at <strong>${companyName}</strong>.</p><p>An official offer letter with further details will be sent to you in a separate email. We were truly impressed and believe you will be a fantastic addition to our team.</p>`;
                break;
            case 'Rejected':
                subject = `Update Regarding Your Application for ${jobTitle}`;
                body = `<p>Dear ${application.fullName},</p><p>Thank you for your interest in the <strong>${jobTitle}</strong> position at <strong>${companyName}</strong> and for taking the time to submit your application.</p><p>While your qualifications are impressive, we have decided to move forward with other candidates whose experience more closely matches the requirements for this particular role. This was a difficult decision due to the high caliber of applicants.</p><p>We wish you the very best in your job search and future professional endeavors. We encourage you to keep an eye on our careers page for other opportunities that may be a fit for you.</p>`;
                break;
            default: 
                subject = `Update on your application for ${jobTitle}`;
                body = `<p>Dear ${application.fullName},</p><p>Your application for the role of <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been updated.</p><p>The new status is: <strong>${status}</strong></p>`;
                break;
        }
        if (body) {
            body += `<p>Best regards,<br/>The Hiring Team at ${companyName}</p>`;
            const htmlBody = getEmailWrapper(subject, body); // Use the wrapper here
            await sendEmail(application.email, subject, htmlBody);
        }
        res.status(200).json({ message: 'Status updated successfully.', application });

    } catch (error) {
        console.error('Error updating application status:', error);
        res.status(500).json({ message: 'Server error while updating status.' });
    }
});


// PUT for bulk status update
// Original Path: PUT /applications/bulk-status
router.put('/bulk-status', async (req, res) => {
    try {
        const { applicationIds, status } = req.body;
        const employerId = req.employer._id;

        if (!Array.isArray(applicationIds) || applicationIds.length === 0 || !status) {
            return res.status(400).json({ message: 'Application IDs and a new status are required.' });
        }
        
        // Ensure employer only updates their own applications
        const result = await Application.updateMany(
            { _id: { $in: applicationIds }, employer: employerId },
            { $set: { status: status } }
        );

        if (result.nModified === 0) {
            // This could mean either no documents were found, or their status was already set to the target status.
            // A more specific check could be done, but this is generally sufficient.
            return res.status(404).json({ message: 'No matching applications found to update for this employer.' });
        }
        res.status(200).json({ message: `${result.nModified} application(s) updated successfully.` });

    } catch (error) {
        console.error('Error during bulk status update:', error);
        res.status(500).json({ message: 'Server error while updating statuses.' });
    }
});


// POST for bulk email to applicants
// Original Path: POST /applications/bulk-email
router.post('/bulk-email', async (req, res) => {
    try {
        const { applicationIds, templateId } = req.body;
        const employerId = req.employer._id;

        const template = await EmailTemplate.findOne({ _id: templateId, employerId });
        if (!template) {
            return res.status(404).json({ message: 'Email template not found.' });
        }

        // Ensure employer only emails their own applicants
        const applications = await Application.find({
            _id: { $in: applicationIds },
            employer: employerId
        }).populate('job', 'jobTitle');

        if (applications.length === 0) {
            return res.status(404).json({ message: 'No valid applications found to email.' });
        }
        
        for (const app of applications) {
            let subject = template.subject
                .replace(/{candidateName}/g, app.fullName)
                .replace(/{jobTitle}/g, app.job.jobTitle)
                .replace(/{companyName}/g, req.employer.companyName);

            let rawBody = template.body
                .replace(/{candidateName}/g, app.fullName)
                .replace(/{jobTitle}/g, app.job.jobTitle)
                .replace(/{companyName}/g, req.employer.companyName);
            
            let formattedBody = formatEmailBody(rawBody);
            const htmlBody = getEmailWrapper(subject, formattedBody);
            
            await sendEmail(app.email, subject, htmlBody);
        }

        res.status(200).json({ message: `Email sent to ${applications.length} applicant(s).` });

    } catch (error) {
        console.error('Error sending bulk email:', error);
        res.status(500).json({ message: 'Server error while sending bulk email.' });
    }
});

export default router;