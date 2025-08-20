import mongoose from 'mongoose';

const emailTemplateSchema = new mongoose.Schema({
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
        index: true,
    },
    name: {
        type: String,
        required: [true, 'Template name is required'],
        trim: true,
    },
    subject: {
        type: String,
        required: [true, 'Email subject is required'],
        trim: true,
    },
    body: {
        type: String,
        required: [true, 'Email body is required'],
    },
}, { timestamps: true });

// Ensure an employer cannot have two templates with the same name
emailTemplateSchema.index({ employerId: 1, name: 1 }, { unique: true });

const EmailTemplate = mongoose.model('EmailTemplate', emailTemplateSchema);

export default EmailTemplate;
