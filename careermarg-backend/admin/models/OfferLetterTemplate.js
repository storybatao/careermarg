import mongoose from 'mongoose';

const offerLetterTemplateSchema = new mongoose.Schema({
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
        index: true,
    },
    templateName: {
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
        required: [true, 'The body of the offer letter is required'],
    },
}, { timestamps: true });

// Ensure an employer cannot have two templates with the same name
offerLetterTemplateSchema.index({ employerId: 1, templateName: 1 }, { unique: true });

const OfferLetterTemplate = mongoose.model('OfferLetterTemplate', offerLetterTemplateSchema);

export default OfferLetterTemplate;