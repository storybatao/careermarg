import express from 'express';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js'; // Assuming middleware is in this path
import Application from '../models/Application.js';

const router = express.Router();

// @desc    Get all applications from all employers for Super Admin
// @route   GET /api/admin/applications
// @access  Private/SuperAdmin
router.get('/', protect, isSuperAdmin, async (req, res) => {
    try {
        const applications = await Application.find({})
            .populate('job', 'jobTitle')
            .populate('employer', 'companyName')
            .sort({ createdAt: -1 });

        res.status(200).json(applications);
    } catch (error) {
        console.error('Error fetching all applications for admin:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;