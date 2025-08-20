import mongoose from 'mongoose';

const employerRoleSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  permissions: {
    type: Object,
    required: true,
  },
}, { timestamps: true });

// Ensure each employer can't have duplicate role names
employerRoleSchema.index({ employerId: 1, name: 1 }, { unique: true });

const EmployerRole = mongoose.model('EmployerRole', employerRoleSchema);

export default EmployerRole;