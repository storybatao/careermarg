import express from 'express';
import Career from '../models/Career.js';
import College from '../models/College.js';

const router = express.Router();

/**
 * @route   GET /api/public/marketing/featured-content
 * @desc    Get all careers and colleges that are marked as featured for public display
 * @access  Public
 */
router.get('/featured-content', async (req, res) => {
    try {
        const [featuredCareers, featuredColleges] = await Promise.all([
            // Find up to 6 featured careers that are also published
            Career.find({ isFeatured: true, isPublished: true }).limit(6).select('id name hindiName tagline image icon stream'),
            // Find up to 6 featured colleges
            College.find({ isFeatured: true }).limit(6).select('id name hindiName logo location career rating')
        ]);

        res.status(200).json({ featuredCareers, featuredColleges });
    } catch (error) {
        console.error('Error fetching public featured content:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;