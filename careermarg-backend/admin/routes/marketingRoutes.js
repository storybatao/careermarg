import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../permissionMiddleware.js';
import Career from '../models/Career.js';
import College from '../models/College.js';

const router = express.Router();

// All routes in this file are protected and require marketing permissions
router.use(protect, authorize('marketing', 'view'));

/**
 * @route   GET /api/admin/marketing/featured-content
 * @desc    Get all careers and colleges that are marked as featured
 * @access  Private (Admin with marketing.view)
 */
router.get('/featured-content', async (req, res) => {
    try {
        const [featuredCareers, featuredColleges] = await Promise.all([
            Career.find({ isFeatured: true }).select('id name'),
            College.find({ isFeatured: true }).select('id name')
        ]);

        res.status(200).json({ featuredCareers, featuredColleges });
    } catch (error) {
        console.error('Error fetching featured content:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/admin/marketing/featured-content
 * @desc    Set which careers and colleges are featured
 * @access  Private (Admin with marketing.manage)
 */
router.post('/featured-content', authorize('marketing', 'manage'), async (req, res) => {
    try {
        const { careerIds, collegeIds } = req.body;

        if (!Array.isArray(careerIds) || !Array.isArray(collegeIds)) {
            return res.status(400).json({ message: 'careerIds and collegeIds must be arrays.' });
        }

        // Atomically update careers:
        // 1. Un-feature all careers that are NOT in the provided list
        await Career.updateMany(
            { _id: { $nin: careerIds }, isFeatured: true },
            { $set: { isFeatured: false } }
        );
        // 2. Feature all careers that ARE in the provided list
        await Career.updateMany(
            { _id: { $in: careerIds }, isFeatured: false },
            { $set: { isFeatured: true } }
        );

        // Atomically update colleges:
        // 1. Un-feature all colleges that are NOT in the provided list
        await College.updateMany(
            { _id: { $nin: collegeIds }, isFeatured: true },
            { $set: { isFeatured: false } }
        );
        // 2. Feature all colleges that ARE in the provided list
        await College.updateMany(
            { _id: { $in: collegeIds }, isFeatured: false },
            { $set: { isFeatured: true } }
        );

        res.status(200).json({ message: 'Featured content updated successfully.' });
    } catch (error) {
        console.error('Error updating featured content:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;