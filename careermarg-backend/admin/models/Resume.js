// models/Resume.js (or ResumeVersion.js, assuming this is the correct file name)
import mongoose from 'mongoose'; // Change from require('mongoose')

const resumeVersionSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  versionName: { type: String, required: true, default: 'Untitled Resume' },
  resumeData: { type: Object, required: true }, // Stores the entire formData object
}, { timestamps: true });

// Add a unique compound index to ensure a user cannot have two resumes with the same name
resumeVersionSchema.index({ userId: 1, versionName: 1 }, { unique: true });

const ResumeVersion = mongoose.model('ResumeVersion', resumeVersionSchema);

export default ResumeVersion; // Change from module.exports = ResumeVersion;
