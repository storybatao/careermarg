import mongoose from 'mongoose';

// This is a sub-document schema. It will not be its own model.
const assignedTaskSchema = new mongoose.Schema({
    // Reference to the master OnboardingTask
    taskTemplateId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'OnboardingTask',
        required: true,
    },
    // The title of the task, duplicated here for easy display on the frontend
    title: {
        type: String,
        required: true,
    },
    // The completion status for this specific user
    status: {
        type: String,
        enum: ['Pending', 'Completed', 'In Review'], // 'In Review' could be for employer verification
        default: 'Pending',
    },
    // Timestamp for when the task was marked as completed
    completedAt: {
        type: Date,
    },
}, { _id: false });


const onboardingChecklistSchema = new mongoose.Schema({
    // Link to the application this checklist belongs to
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true,
        unique: true, // Each application should only have one onboarding checklist
    },
    // Link to the new hire
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // Link to the employer
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
    },
    // The list of tasks assigned to the new hire
    tasks: [assignedTaskSchema],
}, {
    timestamps: true
});

const OnboardingChecklist = mongoose.model('OnboardingChecklist', onboardingChecklistSchema);

export default OnboardingChecklist;