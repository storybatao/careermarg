import express from 'express';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js';
import Job from '../models/Job.js'; // Path goes up two levels to the shared models folder

const router = express.Router();

// @desc    Get all jobs from all employers for the Super Admin
// @route   GET /api/admin/jobs
// @access  Private/SuperAdmin
router.get('/', protect, isSuperAdmin, async (req, res) => {
    try {
        // Fetch all jobs, sort by newest first, and populate the employer's company name
        const jobs = await Job.find({}).sort({ createdAt: -1 }).populate('employer', 'companyName email');
        res.status(200).json(jobs);
    } catch (error) {
        console.error('Error fetching all jobs for admin:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// We will add the PUT route for updating status here later.
// @desc    Update a job's status by ID (Approve/Reject)
// @route   PUT /api/admin/jobs/:id/status
// @access  Private/SuperAdmin
router.put('/:id/status', protect, isSuperAdmin, async (req, res) => {
    try {
        const { status } = req.body;
        const jobId = req.params.id;

        if (!['Active', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status provided.' });
        }

        const job = await Job.findById(jobId);

        if (!job) {
            return res.status(404).json({ message: 'Job not found.' });
        }

        job.status = status;
        const updatedJob = await job.save();
        
        // Employer ki details ke saath updated job wapas bhejein
        const populatedJob = await Job.findById(updatedJob._id).populate('employer', 'companyName email');

        res.status(200).json(populatedJob);

    } catch (error) {
        console.error('Error updating job status by admin:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;