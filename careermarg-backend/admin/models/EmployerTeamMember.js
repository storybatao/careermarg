import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const employerTeamMemberSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: true,
  },
  name: { // NEW: Added name field
    type: String,
    required: true,
    trim: true,
  },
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
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmployerRole',
    required: true
  },
}, { timestamps: true });

employerTeamMemberSchema.pre('save', async function (next) {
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

const EmployerTeamMember = mongoose.model('EmployerTeamMember', employerTeamMemberSchema);

export default EmployerTeamMember;