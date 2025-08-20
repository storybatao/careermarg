import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const employerSchema = new mongoose.Schema({
    // Recruiter's login details
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
    },
    mobileNumber: {
        type: String,
        required: true,
    },
    // Company Profile Details
    companyName: {
        type: String,
        required: true,
        trim: true
    },
    companyLogo: {
        type: String, // URL to the logo
    },
    companyDescription: { // This can be used for a short tagline
        type: String,
    },
    companyWebsite: {
        type: String,
    },
    // *** NEW CODE ADDED HERE ***
    companyAbout: { // For the detailed "About Us" section
        type: String,
        trim: true,
    },
    companyServices: { // An array to store multiple services
        type: [String],
        default: [],
    },
    // *** END OF NEW CODE ***
    // Verification status managed by Super Admin
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected', 'Suspended'],
        default: 'Pending'
    },
    plan: {
        type: String,
        enum: ['free', 'premium'],
        default: 'free'
    },
    google_access_token: {
        type: String,
    },
    google_refresh_token: {
        type: String,
    },
    resetPasswordToken: {
        type: String,
    },
    resetPasswordExpire: {
        type: Date,
    }
}, { timestamps: true });

// Middleware to automatically hash the password before saving
employerSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

const Employer = mongoose.model('Employer', employerSchema);

export default Employer;