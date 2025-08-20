import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema({
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employer',
    required: true,
    index: true,
  },
  subject: {
    type: String,
    required: [true, 'A subject is required for the support ticket.'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['Technical Issue', 'Billing Inquiry', 'Feature Request', 'General Question'],
    required: [true, 'A ticket category is required.'],
    default: 'General Question', // *** THIS IS THE FIX ***
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Closed'],
    default: 'Open',
    index: true,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser',
  },
  lastMessageAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);

export default SupportTicket;