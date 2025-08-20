import express from 'express';
import jwt from 'jsonwebtoken';
import { protectEmployer } from './employerAuthMiddleware.js';
import documentUpload from '../middleware/documentUpload.js';
import OnboardingDocument from '../models/OnboardingDocument.js';
import OnboardingChecklist from '../models/OnboardingChecklist.js';
import Application from '../models/Application.js';
import User from '../models/User.js';

const router = express.Router();

const REQUIRED_DOCUMENTS = [
    'Aadhar Card',
    'PAN Card',
    'Bank Account Details (Passbook/Cancelled Cheque)',
    'Highest Qualification Certificate',
    'Previous Employment Relieving Letter (if applicable)',
];

// --- ROUTES FOR THE NEW HIRE (Accessed via secure token) ---

/**
 * @route   GET /api/public/onboarding/portal/:token
 * @desc    Fetch BOTH the document checklist AND the onboarding task checklist.
 * @access  Public (via secure token)
 */
router.get('/portal/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { applicationId, userId } = decoded;

        // Fetch all necessary data in parallel
        const [uploadedDocuments, onboardingChecklist, user] = await Promise.all([
            OnboardingDocument.find({ applicationId, userId }),
            OnboardingChecklist.findOne({ applicationId, userId }),
            User.findById(userId).select('name')
        ]);

        // Build the document checklist
        const uploadedDocsMap = new Map(uploadedDocuments.map(doc => [doc.documentType, doc]));
        const documentChecklist = REQUIRED_DOCUMENTS.map(docType => {
            const uploadedDoc = uploadedDocsMap.get(docType);
            return {
                name: docType,
                status: uploadedDoc ? uploadedDoc.status : 'Not Uploaded',
                filePath: uploadedDoc ? uploadedDoc.filePath : null,
                rejectionReason: uploadedDoc ? uploadedDoc.rejectionReason : null,
            };
        });

        res.status(200).json({ 
            message: 'Portal data fetched successfully.',
            documentChecklist, // For document uploads
            onboardingChecklist: onboardingChecklist || { tasks: [] }, // For the new task list
            userName: user ? user.name : 'Candidate'
        });

    } catch (error) {
        console.error('Error fetching onboarding portal data:', error);
        res.status(401).json({ message: 'Invalid or expired link.' });
    }
});

/**
 * @route   POST /api/public/onboarding/portal/:token/upload
 * @desc    Upload a document for onboarding.
 * @access  Public (via secure token)
 */
router.post('/portal/:token/upload', (req, res) => {
    try {
        const { token } = req.params;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; 

        const upload = documentUpload.single('document');
        upload(req, res, async (err) => {
            if (err) return res.status(400).json({ message: err.message });
            if (!req.file) return res.status(400).json({ message: 'No file was uploaded.' });
            
            const { applicationId, userId } = req.user;
            const { documentType } = req.body;

            const application = await Application.findById(applicationId);
            if (!application) return res.status(404).json({ message: 'Application not found.' });

            await OnboardingDocument.findOneAndUpdate(
                { applicationId, userId, documentType },
                {
                    filePath: `/uploads/onboarding_docs/${req.file.filename}`,
                    status: 'Pending',
                    rejectionReason: '',
                    employerId: application.employer,
                    userId: userId // Ensure userId is saved
                },
                { upsert: true, new: true, runValidators: true }
            );

            res.status(200).json({ message: `Document '${documentType}' uploaded successfully.` });
        });

    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token.' });
    }
});

/**
 * @route   PUT /api/public/onboarding/portal/:token/task
 * @desc    Update the status of an onboarding task for the new hire.
 * @access  Public (via secure token)
 */
router.put('/portal/:token/task', async (req, res) => {
    try {
        const { token } = req.params;
        const { taskTemplateId, status } = req.body;
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const { applicationId } = decoded;

        if (!['Pending', 'Completed'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status.' });
        }

        const result = await OnboardingChecklist.updateOne(
            { applicationId, "tasks.taskTemplateId": taskTemplateId },
            { 
                $set: { 
                    "tasks.$.status": status,
                    "tasks.$.completedAt": status === 'Completed' ? new Date() : null
                } 
            }
        );

        if (result.nModified === 0) {
            return res.status(404).json({ message: 'Task not found in your checklist.' });
        }

        res.status(200).json({ message: 'Task status updated successfully.' });

    } catch (error) {
        console.error('Error updating task status:', error);
        res.status(401).json({ message: 'Invalid or expired link.' });
    }
});


// --- ROUTES FOR THE EMPLOYER (Accessed via authentication) ---

/**
 * @route   GET /api/employer/onboarding/application/:applicationId/documents
 * @desc    Get all onboarding documents for a specific application.
 * @access  Private (Employer)
 */
router.get('/application/:applicationId/documents', protectEmployer, async (req, res) => {
    try {
        const { applicationId } = req.params;
        const documents = await OnboardingDocument.find({ 
            applicationId, 
            employerId: req.employer._id 
        });
        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: 'Server Error.' });
    }
});

// *** NEW CODE ADDED HERE ***
/**
 * @route   GET /api/employer/onboarding/application/:applicationId/checklist
 * @desc    Get the onboarding checklist for a specific application.
 * @access  Private (Employer)
 */
router.get('/application/:applicationId/checklist', protectEmployer, async (req, res) => {
    try {
        const { applicationId } = req.params;
        const checklist = await OnboardingChecklist.findOne({ 
            applicationId, 
            employerId: req.employer._id 
        });

        if (!checklist) {
            // It's possible a checklist hasn't been generated yet, so return an empty one.
            return res.status(200).json({ tasks: [] });
        }

        res.status(200).json(checklist);
    } catch (error) {
        console.error('Error fetching onboarding checklist:', error);
        res.status(500).json({ message: 'Server Error.' });
    }
});
// *** END OF NEW CODE ***

/**
 * @route   PUT /api/employer/onboarding/documents/:documentId/status
 * @desc    Approve or reject an onboarding document.
 * @access  Private (Employer)
 */
router.put('/documents/:documentId/status', protectEmployer, async (req, res) => {
    try {
        const { documentId } = req.params;
        const { status, rejectionReason } = req.body;

        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status provided.' });
        }
        if (status === 'Rejected' && !rejectionReason) {
            return res.status(400).json({ message: 'Rejection reason is required when rejecting a document.' });
        }

        const document = await OnboardingDocument.findOne({ _id: documentId, employerId: req.employer._id });
        if (!document) {
            return res.status(404).json({ message: 'Document not found or you are not authorized.' });
        }

        document.status = status;
        document.rejectionReason = status === 'Rejected' ? rejectionReason : '';
        await document.save();
        
        res.status(200).json({ message: `Document status updated to ${status}.`, document });

    } catch (error) {
        res.status(500).json({ message: 'Server Error.' });
    }
});


export default router;