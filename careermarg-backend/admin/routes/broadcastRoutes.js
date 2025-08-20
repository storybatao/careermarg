// broadcastRoutes.js
import express from 'express';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js';
import Notification from '../models/Notification.js'; // Correct path
import Employer from '../models/Employer.js';       // Changed from '../admin/models/Employer.js'
import AdminUser from '../models/AdminUser.js';     // Changed from '../admin/models/AdminUser.js'
import Broadcast from '../models/Broadcast.js'; // Assuming this path is correct for Broadcast model

const router = express.Router();

// @desc    Create and send a new broadcast
// @route   POST /api/admin/broadcast
// @access  Private/SuperAdmin
router.post('/', protect, isSuperAdmin, async (req, res) => {
    try {
        const { title, message, targetType, imageUrl, ctaText, ctaUrl } = req.body;

        if (!title || !message || !targetType) {
            return res.status(400).json({ message: 'Title, message, and target are required.' });
        }

        // 1. Create the Broadcast record (for admin's reference)
        const newBroadcast = new Broadcast({
            title,
            message,
            targetAudience: targetType,
            imageUrl: imageUrl || null,
            ctaButton: (ctaText && ctaUrl) ? { text: ctaText, url: ctaUrl } : null,
            sentBy: req.admin._id,
        });
        await newBroadcast.save();

        // 2. Create a single Notification document for this broadcast
        // This notification will be queried by users based on its 'target.type'
        const broadcastNotification = new Notification({
            title,
            message,
            target: {
                type: targetType,
                // 'ids' array is generally empty for 'All' or 'All X' types,
                // it would be populated only for 'Individual' targets.
                ids: [] // Let the schema handle defaults or populate only if 'Individual'
            },
            imageUrl: imageUrl || null,
            ctaButton: (ctaText && ctaUrl) ? { text: ctaText, url: ctaUrl } : null,
            sentBy: req.admin._id,
            readBy: [] // Initialize as empty, users will add their IDs when they read it
        });

        await broadcastNotification.save();

        res.status(201).json({ message: 'Broadcast created and sent successfully!', broadcast: newBroadcast, notification: broadcastNotification });

    } catch (error) {
        console.error('Error creating broadcast:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;