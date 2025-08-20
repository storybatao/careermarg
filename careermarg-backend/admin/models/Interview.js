import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema({
    job: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    employer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
    },
    applicant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application', // Assuming Application model has candidate details
        required: true,
    },
    dateTime: {
        type: Date,
        required: true,
    },
    interviewLink: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Canceled', 'No-show'],
        default: 'Scheduled',
    },
    // --- NEW FIELDS ADDED ---
    feedback: [{
        interviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'EmployerTeamMember', // Reference to the team member who gave feedback
        },
        notes: {
            type: String, // To store interviewer's notes
            trim: true,
        },
        rating: {
            type: Number,
            min: 1,
            max: 5,
        },
        date: {
            type: Date,
            default: Date.now,
        }
    }],
    result: {
        type: String,
        enum: ['Pending', 'Qualified', 'Not Qualified'], // Interview outcome
        default: 'Pending',
    }
    
}, { timestamps: true });

const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;