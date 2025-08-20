import mongoose from 'mongoose';

const employerChannelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
    index: true,
  },
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: true,
    index: true,
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmployerTeamMember',
  }],
  isAnnouncementChannel: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

// Ensure a job post can only have one channel for a given employer
employerChannelSchema.index({ employerId: 1, jobId: 1 }, { unique: true });

const EmployerChannel = mongoose.model('EmployerChannel', employerChannelSchema);

export default EmployerChannel;