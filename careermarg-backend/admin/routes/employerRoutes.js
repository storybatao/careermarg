import express from 'express';
import crypto from 'crypto';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../permissionMiddleware.js';
import Employer from '../models/Employer.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import EmployerRole from '../models/EmployerRole.js';
import EmployerTeamMember from '../models/EmployerTeamMember.js';
import Payment from '../models/Payment.js';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/emailService.js';
import { generateInvoicePdfStream } from '../utils/invoiceGenerator.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();

// @desc    Get all employers with search, filtering, and pagination
// @route   GET /api/admin/employers
// @access  Private (Requires 'employers.view' permission)
router.get('/', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const { search, status, plan, page = 1, limit = 10 } = req.query;
        const query = {};

        if (search) {
            query.$or = [
                { companyName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        if (status) query.status = status;
        if (plan) query.plan = plan;

        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skip = (pageNum - 1) * limitNum;

        const totalEmployers = await Employer.countDocuments(query);
        const employers = await Employer.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        const employersWithJobCounts = await Promise.all(
            employers.map(async (employer) => {
                const jobsPosted = await Job.countDocuments({ employer: employer._id });
                return { ...employer.toObject(), jobsPosted };
            })
        );

        res.status(200).json({
            employers: employersWithJobCounts,
            currentPage: pageNum,
            totalPages: Math.ceil(totalEmployers / limitNum),
            totalEmployers
        });

    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get aggregated stats for a single employer
// @route   GET /api/admin/employers/:id/stats
// @access  Private (Requires 'employers.view' permission)
router.get('/:id/stats', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const employerId = req.params.id;
        const [totalJobs, activeJobs, totalApplications] = await Promise.all([
            Job.countDocuments({ employer: employerId }),
            Job.countDocuments({ employer: employerId, status: 'Active' }),
            Application.countDocuments({ employer: employerId })
        ]);
        res.status(200).json({ totalJobs, activeJobs, totalApplications });
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching stats.' });
    }
});

// @desc    Get all jobs for a specific employer for admin view
// @route   GET /api/admin/employers/:id/jobs
// @access  Private (Requires 'employers.view' permission)
router.get('/:id/jobs', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const jobs = await Job.find({ employer: req.params.id }).sort({ createdAt: -1 });
        const jobsWithCounts = await Promise.all(
            jobs.map(async (job) => {
                const applicationCount = await Application.countDocuments({ job: job._id });
                return { ...job.toObject(), applicationCount };
            })
        );
        res.status(200).json(jobsWithCounts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get all applications for a specific employer
// @route   GET /api/admin/employers/:id/applications
// @access  Private (Requires 'employers.view' permission)
router.get('/:id/applications', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const applications = await Application.find({ employer: req.params.id })
            .populate('job', 'jobTitle')
            .sort({ createdAt: -1 });
        res.status(200).json(applications);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get billing history for a specific employer
// @route   GET /api/admin/employers/:id/billing
// @access  Private (Requires 'employers.view' permission)
router.get('/:id/billing', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const payments = await Payment.find({ employerId: req.params.id }).sort({ createdAt: -1 });
        res.status(200).json(payments);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching billing history.' });
    }
});

// *** NEW CODE ADDED HERE ***
// @desc    Admin downloads an invoice for a specific payment
// @route   GET /api/admin/employers/invoice/:paymentId
// @access  Private (Requires 'employers.view' permission)
router.get('/invoice/:paymentId', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const { paymentId } = req.params;
        await generateInvoicePdfStream(paymentId, res);
    } catch (error) {
        console.error('Admin error generating invoice:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Failed to generate invoice.' });
        }
    }
});
// *** END OF NEW CODE ***

// @desc    Get a single employer by ID
// @route   GET /api/admin/employers/:id
// @access  Private (Requires 'employers.view' permission)
router.get('/:id', protect, authorize('employers', 'view'), async (req, res) => {
    try {
        const employer = await Employer.findById(req.params.id).select('-password');
        if (!employer) {
            return res.status(404).json({ message: 'Employer not found' });
        }
        res.status(200).json(employer);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Update an employer's status (approve/reject/suspend) OR their plan
// @route   PUT /api/admin/employers/:id/status
// @access  Private (Requires 'employers.verify' permission)
router.put('/:id/status', protect, authorize('employers', 'verify'), async (req, res) => {
    try {
        const { status, plan } = req.body;
        const employer = await Employer.findById(req.params.id);

        if (!employer) {
            return res.status(404).json({ message: 'Employer not found.' });
        }

        if (status) {
            if (!['Approved', 'Rejected', 'Pending', 'Suspended'].includes(status)) {
                return res.status(400).json({ message: 'Invalid status provided.' });
            }
            employer.status = status;
            if (status === 'Approved') {
                const ownerRole = await EmployerRole.findOneAndUpdate(
                    { employerId: employer._id, name: 'Owner' },
                    { $set: { employerId: employer._id, name: 'Owner', permissions: { dashboard: { view: true }, jobs: { view: true, create: true, edit: true, delete: true }, applications: { view: true, edit: true, status: true, email: true }, team: { view: true, invite: true, edit: true, delete: true }, hub: { view: true }, companyProfile: { view: true, edit: true }, settings: { view: true, edit: true, billing: true }}}},
                    { upsert: true, new: true }
                );
                await EmployerTeamMember.findOneAndUpdate(
                    { employerId: employer._id, email: employer.email },
                    { $set: { employerId: employer._id, email: employer.email, name: employer.companyName, password: employer.password, role: ownerRole._id }},
                    { upsert: true }
                );
            }
        }

        if (plan) {
            if (!['free', 'premium'].includes(plan)) {
                return res.status(400).json({ message: 'Invalid plan provided.' });
            }
            employer.plan = plan;
        }

        await employer.save();
        
        req.io.emit('employers-updated');

        const updatedEmployer = await Employer.findById(req.params.id).select('-password');
        res.status(200).json(updatedEmployer);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Update status for multiple employers
// @route   PUT /api/admin/employers/bulk-status
// @access  Private (Requires 'employers.verify' permission)
router.put('/bulk-status', protect, authorize('employers', 'verify'), async (req, res) => {
    try {
        const { employerIds, status } = req.body;
        if (!Array.isArray(employerIds) || employerIds.length === 0 || !status) {
            return res.status(400).json({ message: 'Employer IDs and a status are required.' });
        }
        if (!['Approved', 'Rejected', 'Pending', 'Suspended'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status provided.' });
        }

        await Employer.updateMany(
            { _id: { $in: employerIds } },
            { $set: { status: status } }
        );

        req.io.emit('employers-updated');

        res.status(200).json({ message: `Successfully updated ${employerIds.length} employers to ${status}.` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error during bulk update.' });
    }
});

// @desc    Send a password reset email to an employer
// @route   POST /api/admin/employers/:id/send-reset
// @access  Private (Super Admin only)
router.post('/:id/send-reset', protect, async (req, res) => {
    if (req.admin.role.name !== 'Super Admin') {
        return res.status(403).json({ message: 'Forbidden: Only Super Admins can perform this action.' });
    }
    try {
        const employer = await Employer.findById(req.params.id);
        if (!employer) {
            return res.status(404).json({ message: 'Employer not found.' });
        }

        const resetToken = crypto.randomBytes(20).toString('hex');
        employer.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        employer.resetPasswordExpire = Date.now() + 15 * 60 * 1000; // 15 minutes

        await employer.save();

        const resetUrl = `http://localhost:5173/employer-reset-password/${resetToken}`;

        const message = `
            <h1>Password Reset Request</h1>
            <p>You are receiving this email because an admin has initiated a password reset for your account.</p>
            <p>Please click on the following link to reset your password:</p>
            <a href="${resetUrl}" clicktracking=off>${resetUrl}</a>
            <p>This link will expire in 15 minutes.</p>
        `;

        await sendEmail(employer.email, 'Employer Password Reset', message);

        res.status(200).json({ message: 'Password reset email sent successfully.' });

    } catch (error) {
        console.error('Error sending password reset email:', error);
        res.status(500).json({ message: 'Server Error while sending email.' });
    }
});

// @desc    Generate an impersonation token for an employer
// @route   POST /api/admin/employers/:id/impersonate
// @access  Private (Super Admin only)
router.post('/:id/impersonate', protect, async (req, res) => {
    if (req.admin.role.name !== 'Super Admin') {
        return res.status(403).json({ message: 'Forbidden: Only Super Admins can perform this action.' });
    }
    try {
        const employer = await Employer.findById(req.params.id);
        if (!employer) {
            return res.status(404).json({ message: 'Employer not found.' });
        }

        const payload = {
            employerId: employer._id,
            email: employer.email,
            companyName: employer.companyName,
            isImpersonation: true
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });

        res.status(200).json({ token });

    } catch (error) {
        res.status(500).json({ message: 'Server Error during impersonation.' });
    }
});

export default router;