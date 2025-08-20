// notificationRoutes.js
import express from 'express';
import jwt from 'jsonwebtoken';
import Notification from '../models/notification.js'; // Correct path
import Employer from '../models/Employer.js'; // --- FIX: Corrected path for Employer ---
//import Student from '../admin/models/Student.js';   // --- FIX: Corrected path for Student ---

const router = express.Router();

// Middleware to protect routes and identify the user (employer or student) from the token
const protectUser = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            if (decoded.employerId) {
                // Ensure the Employer model is correctly loaded from its new path
                const employer = await Employer.findById(decoded.employerId);
                if (!employer) return res.status(401).json({ message: 'Not authorized, employer not found.' });
                req.user = { id: employer._id, type: 'Employer' };
            } else if (decoded.studentId) {
                // Ensure the Student model is correctly loaded from its new path
                const student = await Student.findById(decoded.studentId);
                if (!student) return res.status(401).json({ message: 'Not authorized, student not found.' });
                req.user = { id: student._id, type: 'Student' };
            } else {
                return res.status(401).json({ message: 'Not authorized, token is not valid for any user type.' });
            }
            next();
        } catch (error) {
            console.error('Token verification error in protectUser:', error.message);
            res.status(401).json({ message: 'Not authorized, token failed.' });
        }
    } else {
        res.status(401).json({ message: 'Not authorized, no token provided.' });
    }
};

/**
 * @route   GET /api/notifications/my-notifications
 * @desc    Get all relevant notifications for the logged-in user (employer or student)
 * @access  Private
 */
router.get('/my-notifications', protectUser, async (req, res) => {
    try {
        const userId = req.user.id;
        const userType = req.user.type;

        // Base query conditions for notifications targeted to 'All'
        const queryConditions = [
            { 'target.type': 'All' },
        ];

        // Add conditions based on user type
        if (userType === 'Employer') {
            queryConditions.push({ 'target.type': 'All Employers' });
            // For individual notifications specifically sent to this employer (if any)
            queryConditions.push({ 'target.type': 'Individual', 'target.ids': userId.toString() }); // Ensure ID is string if target.ids is String
            // Also, query notifications directly linked to this employer via the 'employer' field (if used for direct notifications)
            queryConditions.push({ 'employer': userId });
        } else if (userType === 'Student') {
            queryConditions.push({ 'target.type': 'All Students' });
            // For individual notifications specifically sent to this student (if any)
            queryConditions.push({ 'target.type': 'Individual', 'target.ids': userId.toString() }); // Ensure ID is string
            // Also, query notifications directly linked to this student via the 'student' field (if used for direct notifications)
            queryConditions.push({ 'student': userId });
        }

        // Find notifications matching any of the conditions
        const notifications = await Notification.find({ $or: queryConditions })
            .sort({ createdAt: -1 })
            .limit(20) // Get the 20 most recent notifications
            .lean(); // Use .lean() for better performance

        // Add a dynamic 'isRead' field to each notification for the frontend
        const notificationsWithReadStatus = notifications.map(notification => ({
            ...notification,
            // Check if the current userId is in the notification's readBy array
            // This line will no longer fail
        isRead: (notification.readBy || []).some(readerId => readerId.toString() === userId.toString())
        }));

        res.status(200).json(notificationsWithReadStatus);

    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   PUT /api/notifications/:id/mark-read
 * @desc    Mark a specific notification as read for the logged-in user
 * @access  Private
 */
router.put('/:id/mark-read', protectUser, async (req, res) => {
    try {
        const { id } = req.params; // Notification ID from URL parameter
        const userId = req.user.id; // User ID from authenticated token

        // Find the notification and add the userId to its 'readBy' array
        const updatedNotification = await Notification.findByIdAndUpdate(
            id,
            { $addToSet: { readBy: userId } }, // Add userId if not already present
            { new: true } // Return the updated document
        );

        if (!updatedNotification) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        res.status(200).json({ message: 'Notification marked as read.', notification: updatedNotification });

    } catch (error) {
        console.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/notifications/mark-read
 * @desc    Mark multiple specific notifications as read for the logged-in user (batch update)
 * @access  Private
 */
router.post('/mark-read', protectUser, async (req, res) => {
    try {
        const { notificationIds } = req.body; // Expect an array of notification IDs

        if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
            return res.status(400).json({ message: 'Notification IDs must be a non-empty array.' });
        }

        const userId = req.user.id;

        // Use $addToSet to add the userId to the 'readBy' array for all specified notifications
        await Notification.updateMany(
            { _id: { $in: notificationIds } },
            { $addToSet: { readBy: userId } }
        );

        res.status(200).json({ message: 'Notifications marked as read in bulk.' });

    } catch (error) {
        console.error('Error marking notifications as read in bulk:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;