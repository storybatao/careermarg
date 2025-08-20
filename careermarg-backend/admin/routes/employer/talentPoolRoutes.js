import express from 'express';
// --- THIS PATH IS NOW CORRECTED TO POINT TO THE NEW LOCAL MODEL ---
import User from '../../models/User.js';

const router = express.Router();

/**
 * @route   GET /api/employer/talent-pool/search
 * @desc    Search for discoverable candidates based on filters
 * @access  Private (Premium Employers Only)
 */
router.get('/search', async (req, res) => {
    // Premium Feature Check
    if (req.employer.plan !== 'premium') {
        return res.status(403).json({ 
            message: 'Access to the Talent Pool is a premium feature.' 
        });
    }

    try {
        const { skills } = req.query;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const query = {
            isDiscoverable: true,
            role: 'user'
        };

        if (skills) {
            const skillsArray = skills.split(',').map(skill => new RegExp(skill.trim(), 'i'));
            query['trackedSkills.skillName'] = { $in: skillsArray };
        }
        
        const candidates = await User.find(query)
            .select('name email trackedSkills primaryResumeUrl')
            .skip(skip)
            .limit(limit)
            .lean();

        const totalCandidates = await User.countDocuments(query);

        const finalCandidates = candidates.map(c => ({
            ...c,
            skills: Array.isArray(c.trackedSkills) ? c.trackedSkills.map(s => s.skillName) : [],
            resumeUrl: c.primaryResumeUrl 
        }));

        res.status(200).json({
            candidates: finalCandidates,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalCandidates / limit),
                totalCandidates,
            },
        });

    } catch (error) {
        console.error('Error in Talent Pool search:', error);
        
        res.status(500).json({ 
            message: 'Server error while searching for candidates.',
            debugError: error.message 
        });
    }
});

export default router;