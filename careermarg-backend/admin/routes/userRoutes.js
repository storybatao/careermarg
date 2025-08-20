import express from 'express';
import User from '../models/User.js'; // Adjust path as needed
import { authenticateToken } from '../middleware/userAuthMiddleware.js'; // Adjust path as needed

const router = express.Router();

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

/**
 * @route   PUT /api/user/profile
 * @desc    Update the profile of the logged-in user
 * @access  Private (Authenticated User)
 */
router.put('/profile', async (req, res) => {
    try {
        // *** NEW CODE ADDED HERE: Destructure new fields from the request body ***
        const { 
            name, phoneNumber, stream, state, isDiscoverable, 
            professionalSummary, socialLinks 
        } = req.body;
        const userId = req.user.userId;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const wasDiscoverable = user.isDiscoverable;

        // Update fields only if they are provided in the request
        user.name = name ?? user.name;
        user.phoneNumber = phoneNumber ?? user.phoneNumber;
        user.stream = stream ?? user.stream;
        user.state = state ?? user.state;

        // *** NEW CODE ADDED HERE: Update advanced profile fields ***
        user.professionalSummary = professionalSummary ?? user.professionalSummary;
        if (socialLinks) {
            user.socialLinks.linkedin = socialLinks.linkedin ?? user.socialLinks.linkedin;
            user.socialLinks.github = socialLinks.github ?? user.socialLinks.github;
            user.socialLinks.portfolio = socialLinks.portfolio ?? user.socialLinks.portfolio;
        }
        
        if (typeof isDiscoverable === 'boolean') {
            user.isDiscoverable = isDiscoverable;
        }

        const updatedUser = await user.save();
        
        if (req.io && typeof isDiscoverable === 'boolean' && isDiscoverable !== wasDiscoverable) {
            const candidateData = {
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                skills: updatedUser.trackedSkills.map(s => s.skillName),
                resumeUrl: updatedUser.primaryResumeUrl
            };

            if (updatedUser.isDiscoverable && updatedUser.primaryResumeUrl) {
                req.io.to('employers').emit('new-candidate-discoverable', candidateData);
                console.log(`[Socket.io] Emitted 'new-candidate-discoverable' for user: ${updatedUser.email}`);
            } else {
                req.io.to('employers').emit('candidate-not-discoverable', { userId: updatedUser._id });
                console.log(`[Socket.io] Emitted 'candidate-not-discoverable' for user: ${updatedUser.email}`);
            }
        }

        res.status(200).json({
            message: 'Profile updated successfully!',
            user: {
                name: updatedUser.name,
                email: updatedUser.email,
                phoneNumber: updatedUser.phoneNumber,
                stream: updatedUser.stream,
                state: updatedUser.state,
                isDiscoverable: updatedUser.isDiscoverable,
                professionalSummary: updatedUser.professionalSummary, // *** NEW CODE ADDED HERE ***
                socialLinks: updatedUser.socialLinks, // *** NEW CODE ADDED HERE ***
            }
        });

    } catch (error) {
        console.error('Error updating user profile:', error);
        res.status(500).json({ message: 'Server error while updating profile.' });
    }
});


export default router;