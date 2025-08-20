import express from 'express';
import mongoose from 'mongoose';
import Employer from '../../models/Employer.js';
import Job from '../../models/Job.js';
import Application from '../../models/Application.js';
import Interview from '../../models/Interview.js';
import sendEmail from '../../utils/emailService.js';
import { createCalendarEvent } from '../../utils/googleCalendar.js';

const router = express.Router();

// --- Helper functions for email formatting ---
// These are duplicated here for clarity, but could be moved to a shared utils file.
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
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header"><h2>CareerMarg</h2></div>
        <div class="content">${content}</div>
        <div class="footer"><p>This email was sent by the CareerMarg platform.</p></div>
    </div>
</body>
</html>
    `;
};
// --- End of Helper functions ---

// POST to schedule an interview
// Original Path: POST /schedule-interview
router.post('/schedule', async (req, res) => {
    try {
        const { applicantId, jobId, dateTime, interviewLink } = req.body;
        const employerId = req.employer._id;

        if (!applicantId || !jobId || !dateTime || !interviewLink) {
            return res.status(400).json({ message: 'Missing required interview details.' });
        }

        const employer = await Employer.findById(employerId);
        if (!employer || !employer.google_refresh_token) {
            return res.status(400).json({ message: 'Please connect your Google Calendar account from the settings page first.' });
        }

        const job = await Job.findOne({ _id: jobId, employer: employerId });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you are not authorized.' });
        }
        const applicant = await Application.findOne({ _id: applicantId, job: jobId });
        if (!applicant) {
            return res.status(404).json({ message: 'Applicant not found for this job.' });
        }
        
        const startDateTime = new Date(dateTime);
        const endDateTime = new Date(startDateTime.getTime() + 30 * 60000);

        const eventDetails = {
            summary: `Interview: ${applicant.fullName} for ${job.jobTitle}`,
            description: `This is an interview for the position of ${job.jobTitle}.\n\nCandidate: ${applicant.fullName}\nEmail: ${applicant.email}\n\nMeeting Link: ${interviewLink}`,
            startDateTime: startDateTime.toISOString(),
            endDateTime: endDateTime.toISOString(),
            attendeeEmail: applicant.email,
            creatorEmail: employer.email,
        };

        const tokens = {
            access_token: employer.google_access_token,
            refresh_token: employer.google_refresh_token,
        };

        const calendarEventLink = await createCalendarEvent(tokens, eventDetails);

        const newInterview = new Interview({
            job: jobId,
            employer: employerId,
            applicant: applicantId,
            dateTime: startDateTime,
            interviewLink: calendarEventLink || interviewLink,
        });
        await newInterview.save();
        
        const rawBody = `
Dear ${applicant.fullName},

Thank you for applying for the position of ${job.jobTitle} at ${req.employer.companyName}. We were impressed with your profile and would like to invite you to the next stage of our hiring process.

We have scheduled an interview for you on ${startDateTime.toLocaleDateString()} at ${startDateTime.toLocaleTimeString()}.

Please use the following link to join the meeting: ${interviewLink}

Please confirm your availability by replying to this email. If you have any questions or need to reschedule, feel free to contact us at ${job.contactEmail}.

We look forward to speaking with you!

Best regards,
${req.employer.companyName}
`;
        
        const formattedBody = formatEmailBody(rawBody);
        const subject = `Your Interview Invitation for the Role of ${job.jobTitle}`;
        const htmlBody = getEmailWrapper(subject, formattedBody);
        
        await sendEmail(applicant.email, subject, htmlBody);

        res.status(201).json({ message: 'Interview scheduled and calendar event created!', interview: newInterview });

    } catch (error) {
        console.error('Error scheduling interview:', error);
        res.status(500).json({ message: error.message || 'Server error while scheduling interview.' });
    }
});

// GET interview analytics
// Original Path: GET /analytics/interviews
router.get('/analytics', async (req, res) => {
    try {
        const employerId = req.employer._id;
        const scheduled = await Interview.countDocuments({ employer: employerId, status: 'Scheduled' });
        const completed = await Interview.countDocuments({ employer: employerId, status: 'Completed' });
        const total = await Interview.countDocuments({ employer: employerId });
        res.status(200).json({ scheduled, completed, total });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET interviews scheduled for today
// Original Path: GET /interviews/today
router.get('/today', async (req, res) => {
    try {
        const employerId = req.employer._id;
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);
        const interviews = await Interview.find({
            employer: employerId,
            dateTime: { $gte: startOfDay, $lte: endOfDay }
        }).populate({
            path: 'applicant',
            select: 'fullName email resumeUrl',
            populate: { path: 'job', select: 'jobTitle' }
        }).sort({ dateTime: 1 });
        res.status(200).json(interviews);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT to add feedback to an interview
// Original Path: PUT /interviews/:id/feedback
router.put('/:id/feedback', async (req, res) => {
    try {
        const { id } = req.params;
        const { feedback, result, status } = req.body;
        const interview = await Interview.findOne({ _id: id, employer: req.employer._id });
        if (!interview) {
            return res.status(404).json({ message: 'Interview not found.' });
        }
        interview.feedback = feedback;
        interview.result = result;
        interview.status = status; // e.g., 'Completed'
        await interview.save();

        // Optionally, update application status based on interview result
        if (result === 'Qualified' || result === 'Not Qualified') {
            const application = await Application.findById(interview.applicant);
            if (application) {
                if (result === 'Qualified') {
                    application.status = 'Offered';
                } else if (result === 'Not Qualified') {
                    application.status = 'Rejected';
                }
                await application.save();
            }
        }
        res.status(200).json(interview);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});


export default router;