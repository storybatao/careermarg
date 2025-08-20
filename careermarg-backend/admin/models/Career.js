// models/Career.js
import mongoose from 'mongoose';

const careerPathLevelSchema = new mongoose.Schema({
  level: { type: String, required: true },
  skillsNeeded: { type: [String] },
  salaryRange: { type: String },
  rolesResponsibilities: { type: [String] }
}, { _id: false });

const careerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  hindiName: { type: String },
  tagline: { type: String },
  hindiTagline: { type: String },
  description: { type: String },
  hindiDescription: { type: String },
  image: { type: String },
  averageSalary: { type: Number },
  entryLevelSalary: { type: Number },
  midCareerSalary: { type: Number },
  seniorLevelSalary: { type: Number },
  growthRate: { type: Number },
  educationRequirements: { type: [String] },
  skillsRequired: { type: [String] },
  jobOutlook: { type: String },
  relatedCareers: { type: [String] },
  responsibilities: { type: [String] },
  careerPath: { type: [careerPathLevelSchema] },
  industry: { type: [String] },
  type: { type: String },
  keywords: { type: [String] },
  icon: { type: String },
  stream: { type: String },
  isPublished: {
    type: Boolean,
    default: true,
    index: true,
  },
  // *** NEW CODE ADDED HERE ***
  isFeatured: {
    type: Boolean,
    default: false,
    index: true,
  },
  // *** END OF NEW CODE ***
}, { timestamps: true });

const Career = mongoose.model('Career', careerSchema);

export { careerSchema };

export default Career;