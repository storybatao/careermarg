import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Schema for tracking individual skill progress
const SkillProgressSchema = new mongoose.Schema({
    skillName: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
    goal: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
}, { _id: true });

// Schema for AI counsellor chat history messages
const messageSchema = new mongoose.Schema({
    id: { type: Number, required: true },
    sender: { type: String, required: true },
    type: { type: String, required: true, default: 'text' },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
    toolName: { type: String }
}, { _id: false });

// Main User Schema for Students/Candidates
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: false,
    trim: true,
  },
  stream: {
    type: String,
    trim: true,
  },
  state: {
    type: String,
    trim: true,
  },
  // *** NEW CODE ADDED HERE ***
  professionalSummary: {
    type: String,
    trim: true,
    maxlength: 500
  },
  socialLinks: {
    linkedin: { type: String, trim: true },
    github: { type: String, trim: true },
    portfolio: { type: String, trim: true },
  },
  // *** END OF NEW CODE ***
  subscriptionStatus: {
    type: String,
    enum: ['free', 'premium'],
    default: 'free',
  },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  quizResultSummary: {
    type: String,
    default: 'No quiz results yet.',
  },
  psychometricReport: {
    type: Object,
    default: null,
  },
  totalSkills: {
    type: Number,
    default: 0,
  },
  completedSkills: {
    type: Number,
    default: 0,
  },
  timelineEvents: {
    type: Number,
    default: 0,
  },
  referralBalance: {
    type: Number,
    default: 0,
  },
  unreadAlerts: {
    type: Number,
    default: 0,
  },
  resumes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ResumeVersion'
  }],
  quizHistory: [{
    quizId: String,
    score: Number,
    dateTaken: Date,
  }],
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  counsellorHistory: {
      type: [messageSchema],
      default: []
  },
  skillPoints: {
    type: Number,
    default: 0
  },
  badges: {
    type: [String],
    default: []
  },
  trackedSkills: {
    type: [SkillProgressSchema],
    default: []
  },
  isDiscoverable: {
    type: Boolean,
    default: false,
    index: true,
  },
  primaryResumeUrl: {
    type: String,
    default: null,
  }
}, { timestamps: true });

// Middleware to hash password before saving
userSchema.pre('save', async function(next) {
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

// Method to compare password for login
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error(error);
  }
};

const User = mongoose.model('User', userSchema);

export default User;