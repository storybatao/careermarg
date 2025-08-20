import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
    jobTitle: {
        type: String,
        required: [true, 'Job title is required'],
        trim: true,
        maxlength: [100, 'Job title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Job description is required'],
        minlength: [50, 'Description should be at least 50 characters'],
        maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    location: {
        type: String,
        required: [true, 'Location is required'],
        trim: true,
        maxlength: [100, 'Location cannot exceed 100 characters']
    },
    salaryRange: {
        type: String,
        trim: true,
        maxlength: [50, 'Salary range cannot exceed 50 characters']
    },
    employmentType: {
        type: String,
        enum: {
            values: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
            message: '{VALUE} is not a valid employment type'
        },
        required: [true, 'Employment type is required']
    },
    experienceLevel: {
        type: String,
        enum: {
            values: ['Entry-level', 'Associate', 'Mid-level', 'Senior-level', 'Director', 'Executive'],
            message: '{VALUE} is not a valid experience level'
        },
        required: [true, 'Experience level is required']
    },
    skillsRequired: {
        type: [String],
        default: [],
        validate: {
            validator: function(v) {
                return v.every(skill => skill.length <= 50);
            },
            message: 'Each skill must be 50 characters or less'
        }
    },
    responsibilities: {
        type: [String],
        default: [],
        validate: {
            validator: function(v) {
                return v.every(resp => resp.length <= 200);
            },
            message: 'Each responsibility must be 200 characters or less'
        }
    },
    applicationDeadline: {
        type: Date,
        required: [true, 'Application deadline is required'],
        validate: {
            validator: function(v) {
                return v > new Date();
            },
            message: 'Application deadline must be in the future'
        }
    },
    vacancies: {
        type: Number,
        default: 1,
        min: [1, 'Vacancies must be at least 1'],
        max: [1000, 'Vacancies cannot exceed 1000']
    },
    companyWebsite: {
        type: String,
        trim: true,
        validate: {
            validator: function(v) {
                if (!v) return true;
                return /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(v);
            },
            message: 'Please enter a valid website URL'
        }
    },
    contactEmail: {
        type: String,
        required: [true, 'Contact email is required'],
        lowercase: true,
        trim: true,
        match: [/.+@.+\..+/, 'Please enter a valid email address']
    },
    hrMobileNumber: {
        type: String,
        required: [true, 'HR mobile number is required'],
        trim: true,
        validate: {
            validator: function(v) {
                return /^[0-9]{10,15}$/.test(v);
            },
            message: 'Please enter a valid mobile number (10-15 digits)'
        }
    },
    employer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: [true, 'Employer reference is required'],
        index: true // Add index for faster queries
    },
    status: {
        type: String,
        enum: {
            values: ['Pending Review', 'Active', 'Closed', 'Rejected'],
            message: '{VALUE} is not a valid status'
        },
        default: 'Pending Review',
        index: true // Add index for faster filtering
    },
    // ** NEW CODE ADDED HERE **
    viewCount: {
        type: Number,
        default: 0,
    }
}, { 
    timestamps: true,
    bufferTimeoutMS: 30000, // Increase buffer timeout to 30 seconds
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Add compound indexes for common query patterns
jobSchema.index({ employer: 1, status: 1 });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ jobTitle: 'text', description: 'text' });

// Add a pre-save hook to validate data
jobSchema.pre('save', function(next) {
    // Trim all string fields
    for (const [key, value] of Object.entries(this._doc)) {
        if (typeof value === 'string') {
            this[key] = value.trim();
        }
    }
    
    // Convert skills and responsibilities to arrays if they're strings
    if (typeof this.skillsRequired === 'string') {
        this.skillsRequired = this.skillsRequired.split(',').map(s => s.trim());
    }
    if (typeof this.responsibilities === 'string') {
        this.responsibilities = this.responsibilities.split(',').map(r => r.trim());
    }
    
    next();
});

// Add a virtual for days remaining
jobSchema.virtual('daysRemaining').get(function() {
    const now = new Date();
    const deadline = this.applicationDeadline;
    const diffTime = deadline - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// --- DEEP DEBUG ---
jobSchema.pre('findOne', function() {
  console.log('[Job.js DEBUG] A "findOne" query is about to be executed with this filter:', this.getFilter());
});
// --- END DEBUG ---

const Job = mongoose.model('Job', jobSchema);



export default Job;