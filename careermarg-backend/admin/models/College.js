// models/College.js
import mongoose from 'mongoose';

const collegeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Unique identifier, useful for slugs
  name: { type: String, required: true },
  hindiName: { type: String },
  logo: { type: String },
  location: { type: String },
  career: { type: String }, // e.g., "Engineering", "Medical", "Arts"
  state: { type: String },
  minMarksGeneral: { type: Number }, // General cutoff percentile/rank
  type: { type: String }, // e.g., "Govt", "Private"
  hostel: { type: Boolean },
  rating: { type: Number },
  applyLink: { type: String },
  description: { type: String },
  hindiDescription: { type: String },
  acceptedExams: [{ // Array of exams and their cutoffs
    examName: { type: String },
    cutoffs: [{
      category: { type: String }, // e.g., "General", "OBC", "SC"
      cutoffRank: { type: Number }, // For rank-based exams like JEE
      cutoffScore: { type: Number }, // For score-based exams like NEET
      year: { type: Number } // Year of cutoff data
    }]
  }],
  coursesOffered: { type: [String] },
  feesRange: { type: String },
  placementRate: { type: String },
  website: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },
  images: { type: [String] }, // Array of image URLs
  // NEW: Infrastructure and Placements fields
  infrastructure: { type: [String] }, // Array of strings for infrastructure details
  placements: {
    averageSalary: { type: String },
    highestSalary: { type: String },
    companies: { type: [String] },
    placementRate: { type: String },
  },
  // *** NEW CODE ADDED HERE ***
  isFeatured: {
    type: Boolean,
    default: false,
    index: true,
  },
  // *** END OF NEW CODE ***
}, { timestamps: true }); // Adds createdAt and updatedAt timestamps

const College = mongoose.model('College', collegeSchema);
export default College;