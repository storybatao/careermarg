import mongoose from 'mongoose';

/**
 * Represents a single job application submitted by a candidate.
 * This schema links a Job, an Employer, and the Candidate, and stores
 * all the information submitted during the application process.
 */
const applicationSchema = new mongoose.Schema({
    // --- Core Associations ---
    job: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Job', 
        required: true,
        index: true // Index for faster lookups by job
    },
    employer: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Employer', 
        required: true 
    },
    candidateId: { 
        type: String, // Can be the student's User ID from your User model
        required: true,
        index: true // Index for faster lookups by candidate
    },

    // --- Information Submitted by the Candidate ---
    fullName: { 
        type: String, 
        required: [true, 'Full name is required'],
        trim: true
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'],
        trim: true,
        lowercase: true
    },
    phoneNumber: { 
        type: String,
        trim: true
    },
    coverLetter: { 
        type: String, // Optional cover letter text
        trim: true
    },
    resumeUrl: { 
        type: String, 
        required: [true, 'A resume/CV is required'] 
    },

    // --- Status for the Applicant Tracking System (ATS) ---
    // This status is managed by the employer.
   status: {
    type: String,
    // --- NEW STATUSES ADDED ---
    enum: ['Applied', 'Viewed', 'Shortlisted', 'Interviewing', 'Offered', 'Hired', 'Rejected'],
    default: 'Applied'
    },
    // --- NEW CODE ADDED ---
    matchScore: {
        type: Number,
        default: 0
    }
    
}, { 
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true 
});

// --- DEEP DEBUG ---
applicationSchema.pre('findOne', function() {
  console.log('[Application.js DEBUG] A "findOne" query is about to be executed with this filter:', this.getFilter());
});
// --- END DEBUG ---


const Application = mongoose.model('Application', applicationSchema);

export default Application;