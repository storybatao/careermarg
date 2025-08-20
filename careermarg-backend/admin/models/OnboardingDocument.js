import mongoose from 'mongoose';

const onboardingDocumentSchema = new mongoose.Schema({
    // Link to the employer who requested the document
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employer',
        required: true,
        index: true,
    },
    // Link to the specific application, which identifies the hired candidate
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true,
        index: true,
    },
    // Direct link to the User (the new hire)
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // The type of document being requested (e.g., "Aadhar Card", "PAN Card")
    documentType: {
        type: String,
        required: true,
        trim: true,
    },
    // The path on the server where the uploaded file is stored
    filePath: {
        type: String,
        required: true,
    },
    // The verification status of the document, to be updated by the employer
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending',
        index: true,
    },
    // Optional reason provided by the employer if a document is rejected
    rejectionReason: {
        type: String,
        trim: true,
    },
}, { 
    timestamps: true // Automatically adds createdAt and updatedAt timestamps
});

// Compound index to prevent duplicate document types for the same application
onboardingDocumentSchema.index({ applicationId: 1, documentType: 1 }, { unique: true });

const OnboardingDocument = mongoose.model('OnboardingDocument', onboardingDocumentSchema);

export default OnboardingDocument;