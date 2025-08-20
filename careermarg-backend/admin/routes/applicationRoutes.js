// applicationRoutes.js (with detailed trace debugging and file cleanup logic)

import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import fs from 'fs/promises';
import { createRequire } from 'module'; // --- MODIFIED: Import 'createRequire'
import { authenticateToken } from '../middleware/userAuthMiddleware.js';
import uploadResume from '../middleware/fileUpload.js';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import sendEmail from '../utils/emailService.js';
import { calculateMatchScore } from '../utils/scoringService.js';

// --- MODIFIED: Use 'require' for pdf-parse to avoid import issues ---
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');
// --- END OF MODIFICATION ---

console.log('[applicationRoutes.js DEBUG] This file has been loaded.');

const router = express.Router();

// --- NEW MAILER UTILITY (PLACEHOLDER) ---
const sendEmailNotification = async (recipientEmail, subject, body) => {
    console.log(`Sending email to ${recipientEmail} with subject: ${subject}`);
    console.log(`Email body: ${body}`);
};

router.post('/jobs/:jobId/apply', authenticateToken, (req, res) => {
    console.log('\n--- JOB APPLICATION TRACE START ---');
    console.log('[STEP 1] Request has passed authenticateToken middleware.');

    const upload = uploadResume.single('resume');
    console.log('[STEP 2] Multer upload middleware is about to run.');

    upload(req, res, async function (err) {
        console.log('[STEP 3] Inside Multer callback.');
        if (err) {
            console.error('🔴 [ERROR] Multer error:', err);
            return res.status(400).json({ message: err.message });
        }
        console.log('[STEP 4] Multer finished successfully. File data:', req.file);
        console.log('[STEP 5] Body data:', req.body);

        try {
            const { jobId } = req.params;
            console.log(`[STEP 6] Extracted jobId: ${jobId}`);

            console.log(`[STEP 7] Checking Mongoose connection state...`);
            const connectionState = mongoose.connection.readyState;
            console.log(`[--] Mongoose Connection State: ${connectionState} (1=connected)`);

            console.log('[STEP 8] About to execute Job.findById...');
            const job = await Job.findById(jobId).populate('employer', 'companyName');
            console.log('[STEP 9] Job.findById has finished.');

            if (!job) {
                console.error(`🔴 [ERROR] Job with ID ${jobId} not found in the database.`);
                if (req.file && req.file.path) {
                    await fs.unlink(req.file.path);
                }
                return res.status(404).json({ message: 'Job not found.' });
            }
            console.log('[--] Found job:', job.jobTitle);

            const candidateIdentifier = req.user ? req.user._id : null;
            if (!candidateIdentifier) {
                console.error('🔴 [ERROR] Authentication error, user ID not found in token.');
                if (req.file && req.file.path) {
                    await fs.unlink(req.file.path);
                }
                return res.status(401).json({ message: 'Authentication error, user ID not found.' });
            }
            console.log(`[STEP 10] About to check for existing application for candidate: ${candidateIdentifier}`);

            const existingApplication = await Application.findOne({ job: jobId, candidateId: candidateIdentifier });
            console.log('[STEP 11] Application.findOne has finished.');

            if (existingApplication) {
                console.error('🔴 [ERROR] User has already applied for this job.');
                if (req.file && req.file.path) {
                    await fs.unlink(req.file.path);
                }
                return res.status(400).json({ message: 'You have already applied for this job.' });
            }
            console.log('[--] No existing application found. Proceeding.');

            const newApplication = new Application({
                job: jobId,
                employer: job.employer,
                candidateId: candidateIdentifier,
                fullName: req.body.fullName,
                email: req.body.email,
                phoneNumber: req.body.phoneNumber,
                coverLetter: req.body.coverLetter,
                resumeUrl: `/uploads/resumes/${req.file.filename}`
            });
            console.log('[STEP 12] New application object created:', newApplication);

            console.log('[STEP 13] About to save the new application...');
            await newApplication.save();
            console.log('✅ [SUCCESS] New application saved successfully!');

            let resumeText = req.body.resumeText || '';

            if (req.file && req.file.path && req.file.mimetype === 'application/pdf') {
                console.log(`[SCORING] Parsing resume PDF on backend from path: ${req.file.path}`);
                try {
                    const dataBuffer = await fs.readFile(req.file.path);
                    const pdfData = await pdf(dataBuffer);
                    if (pdfData.text) {
                        resumeText = pdfData.text;
                        console.log(`[SCORING] Backend PDF parsing successful.`);
                    }
                } catch (pdfError) {
                    console.error(`[SCORING] Backend PDF parsing failed. Using frontend text if available. Error: ${pdfError.message}`);
                }
            }

            const score = calculateMatchScore(job, newApplication, resumeText);
            newApplication.matchScore = score;
            await newApplication.save();
            console.log(`✅ [SUCCESS] Match score calculated and saved: ${score}%`);

            const subject = `Application Received for ${job.jobTitle} at ${job.employer.companyName}`;
            const body = `
                <p>Dear ${req.body.fullName},</p>
                <p>We have successfully received your application for the position of <strong>${job.jobTitle}</strong> at <strong>${job.employer.companyName}</strong>.</p>
                <p>We appreciate your interest and will contact you if there are any updates regarding your application status.</p>
                <p>Thank you for using our platform.</p>
                <p>Best regards,<br/>The CareerMarg Team</p>
            `;
            await sendEmail(req.body.email, subject, body);
            console.log('✅ [SUCCESS] Confirmation email sent to applicant!');

            console.log('--- JOB APPLICATION TRACE END ---');
            res.status(201).json({ message: 'Application submitted successfully!' });

        } catch (serverError) {
            console.error('🔴 [ERROR] Caught in the final catch block:', serverError);
            if (req.file && req.file.path) {
                await fs.unlink(req.file.path);
            }
            console.log('--- JOB APPLICATION TRACE END ---');
            res.status(500).json({ message: 'An error occurred on the server while processing your application.' });
        }
    });
});

export default router;