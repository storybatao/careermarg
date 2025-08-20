// Notification.js
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    message: {
        type: String,
        required: true,
        trim: true,
    },
    target: {
        type: {
            type: String,
            enum: ['All', 'All Students', 'All Employers', 'Individual'],
            required: true,
        },
        // This 'ids' array is primarily for 'Individual' targets,
        // For 'All' or 'All Employers/Students', the type itself indicates the target.
        ids: [{
            type: mongoose.Schema.Types.ObjectId,
            // We can use refPath if we need to populate these based on target.type,
            // but for simple ID storage for individual targeting, String is fine too if ref isn't needed here.
            // Using String for simplicity unless explicit population by type is required
            type: String,
        }]
    },
    imageUrl: {
        type: String,
    },
    ctaButton: {
        text: String,
        url: String,
    },
    sentBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AdminUser',
        required: true,
    },
    // --- FIX: Renamed 'read' to 'readBy' to store multiple user IDs (ObjectIds) ---
    readBy: [{
        type: mongoose.Schema.Types.ObjectId,
        // No ref needed here as it can be either Employer or Student ID
    }],
    // --- FIX: Make 'employer' and 'student' optional. They are for direct targeting, not for broadcasts. ---
    employer: { // This field can be used for direct notifications to a single employer
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: false, // Changed to false
    },
    student: { // This field can be used for direct notifications to a single student
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student', // Assuming a Student model exists
        required: false, // Changed to false
    },
}, {
    timestamps: true
});

export default mongoose.models.Notification || mongoose.model('Notification', notificationSchema);