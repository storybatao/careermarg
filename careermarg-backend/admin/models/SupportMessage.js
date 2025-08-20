import mongoose from 'mongoose';

const supportMessageSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SupportTicket',
    required: true,
    index: true,
  },
  sender: {
    type: String,
    enum: ['Employer', 'Admin'],
    required: true,
  },
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    // Note: We don't use 'ref' here because it could be an Employer or an AdminUser
  },
  content: {
    type: String,
    required: true,
  },
}, { timestamps: true });

const SupportMessage = mongoose.model('SupportMessage', supportMessageSchema);

export default SupportMessage;