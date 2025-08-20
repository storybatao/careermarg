import express from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Employer from '../models/Employer.js';
import Job from '../models/Job.js';
import sendEmail from '../utils/emailService.js';
import OnboardingTask from '../models/OnboardingTask.js';
import OnboardingChecklist from '../models/OnboardingChecklist.js';
import Employee from '../models/Employee.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();
const FRONTEND_URL = 'http://localhost:5173';

router.get('/respond/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const { action } = req.query; 

        if (!action || !['accepted', 'declined'].includes(action)) {
            return res.status(400).send('<h1>Invalid Action</h1><p>The action provided is invalid.</p>');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { applicationId } = decoded;

        const application = await Application.findById(applicationId).populate('employer', 'companyName').populate('job', 'jobTitle');
        if (!application) {
            return res.status(404).send('<h1>Application Not Found</h1><p>This offer link is no longer valid.</p>');
        }

        if (application.status !== 'Offered') {
             return res.status(400).send(`<h1>Offer Already Responded</h1><p>A response for this offer has already been recorded with the status: ${application.status}.</p>`);
        }

        application.status = action === 'accepted' ? 'Hired' : 'Rejected';
        await application.save();
        
        if (req.io) {
            const employerRoom = `employer_${application.employer._id}`;
            const notificationPayload = {
                _id: new mongoose.Types.ObjectId(),
                title: `Offer ${action}`,
                message: `${application.fullName} has ${action} your job offer for the position of ${application.job.jobTitle}.`,
                applicationId: application._id,
                createdAt: new Date(),
                isRead: false
            };
            req.io.to(employerRoom).emit('newNotification', notificationPayload);
        }
        
        if (action === 'accepted') {
            try {
                const masterTasks = await OnboardingTask.find({ employerId: application.employer._id });

                if (masterTasks.length > 0) {
                    const assignedTasks = masterTasks.map(task => ({
                        taskTemplateId: task._id,
                        title: task.title,
                        status: 'Pending'
                    }));
                    const newChecklist = new OnboardingChecklist({
                        applicationId: application._id,
                        userId: application.candidateId,
                        employerId: application.employer._id,
                        tasks: assignedTasks
                    });
                    await newChecklist.save();
                    console.log(`Successfully created onboarding checklist for application: ${application._id}`);
                }
            } catch (checklistError) {
                console.error(`Error creating onboarding checklist for application ${application._id}:`, checklistError);
            }

            // *** NEW CODE ADDED HERE: Create the Employee Record ***
            try {
                const existingEmployee = await Employee.findOne({ applicationId: application._id });
                if (!existingEmployee) {
                    const newEmployee = new Employee({
                        employerId: application.employer._id,
                        userId: application.candidateId,
                        applicationId: application._id,
                        fullName: application.fullName,
                        email: application.email,
                        jobTitle: application.job.jobTitle,
                        joiningDate: new Date() // Sets joining date to today
                    });
                    await newEmployee.save();
                    console.log(`Successfully created employee record for ${application.fullName}`);
                }
            } catch (employeeCreationError) {
                console.error(`Error creating employee record for application ${application._id}:`, employeeCreationError);
            }
            // *** END OF NEW CODE ***

            const onboardingToken = jwt.sign(
                { applicationId: application._id, userId: application.candidateId },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );

            const onboardingUrl = `${FRONTEND_URL}/onboarding/${onboardingToken}`;

            const emailSubject = `Next Steps: Onboarding for your new role at ${application.employer.companyName}`;
            const emailHtml = `
                <h1>Welcome Aboard!</h1>
                <p>Dear ${application.fullName},</p>
                <p>We are thrilled that you have accepted the offer for the <strong>${application.job.jobTitle}</strong> position!</p>
                <p>To begin the onboarding process, please follow the secure link below to upload your required documents and complete your checklist.</p>
                <a href="${onboardingUrl}" style="display: inline-block; padding: 12px 24px; background-color: #3B82F6; color: white; text-decoration: none; border-radius: 5px; font-weight: bold;">Go to Onboarding Portal</a>
                <p>This link is valid for 30 days.</p>
                <p>Best regards,<br/>The ${application.employer.companyName} Team</p>
            `;

            await sendEmail(application.email, emailSubject, emailHtml);
            console.log(`Onboarding email sent to ${application.email}`);
        }

        res.send(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Offer Response Confirmation</title>
                <style>
                    body { font-family: Arial, sans-serif; background-color: #f4f4f4; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
                    .container { text-align: center; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
                    h1 { color: ${action === 'accepted' ? '#28a745' : '#dc3545'}; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Thank You!</h1>
                    <p>Your response of "Offer ${action}" for the position at <strong>${application.employer.companyName}</strong> has been recorded.</p>
                    <p>You may now close this window.</p>
                </div>
            </body>
            </html>
        `);

    } catch (error) {
        console.error('Error handling offer response:', error);
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return res.status(401).send('<h1>Invalid or Expired Link</h1><p>This offer response link is either invalid or has expired. Please contact the employer.</p>');
        }
        res.status(500).send('<h1>Error</h1><p>An error occurred while processing your response. Please contact the employer directly.</p>');
    }
});

export default router;