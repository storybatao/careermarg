import mongoose from 'mongoose';

const onboardingTaskSchema = new mongoose.Schema({
    // Link to the employer who created and owns this task template
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
        index: true,
    },
    // The title of the task
    title: {
        type: String,
        required: [true, 'Task title is required.'],
        trim: true,
    },
    // A more detailed description of what the new hire needs to do
    description: {
        type: String,
        trim: true,
    },
    // The type of action required from the new hire
    taskType: {
        type: String,
        enum: ['Document Upload', 'Policy Acknowledgement', 'Profile Completion', 'General'],
        default: 'General',
    },
    // An optional link to a document that needs to be reviewed or signed
    documentLink: {
        type: String,
        trim: true,
    },
}, {
    timestamps: true 
});

// Ensure an employer cannot have two tasks with the same title
onboardingTaskSchema.index({ employerId: 1, title: 1 }, { unique: true });

const OnboardingTask = mongoose.model('OnboardingTask', onboardingTaskSchema);

export default OnboardingTask;