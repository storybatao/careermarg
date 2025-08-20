import mongoose from 'mongoose';

const richPreviewSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['candidate', 'job'],
  },
  title: String,
  subtitle: String,
  imageUrl: String,
  link: String,
}, { _id: false });

const employerMessageSchema = new mongoose.Schema({
  channelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmployerChannel',
    required: true,
    index: true,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmployerTeamMember',
    required: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  mentions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'EmployerTeamMember',
  }],
  richPreview: richPreviewSchema,
  isTask: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

const EmployerMessage = mongoose.model('EmployerMessage', employerMessageSchema);

export default EmployerMessage;