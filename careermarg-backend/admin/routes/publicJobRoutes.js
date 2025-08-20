// In: careermarg-backend/routes/publicJobRoutes.js

import express from 'express';
import Job from '../models/Job.js'; // Correctly points to the model

const router = express.Router();

// Get all active jobs for public listing
router.get('/', async (req, res) => {
    try {
        const jobs = await Job.find({ status: 'Active' })
            .populate('employer', 'companyName logo location')
            .sort({ createdAt: -1 });

        res.status(200).json(jobs);
    } catch (error) {
        console.error('Error fetching public job listings:', error);
        res.status(500).json({ message: 'Server Error: Could not fetch job listings.' });
    }
});

// ** NEW CODE ADDED HERE **
// Get a single job by ID and increment its view count
router.get('/:id', async (req, res) => {
    try {
        const job = await Job.findOneAndUpdate(
            { _id: req.params.id, status: 'Active' },
            { $inc: { viewCount: 1 } },
            { new: true } // Return the updated document
        ).populate('employer', 'companyName');

        if (!job) {
            return res.status(404).json({ message: 'Job not found or is not active.' });
        }
        res.status(200).json(job);
    } catch (error) {
        console.error('Error fetching single job:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});
// ** END OF NEW CODE **

export default router;