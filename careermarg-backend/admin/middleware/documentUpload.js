import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Define the absolute path for the onboarding documents directory
const uploadDir = path.join(process.cwd(), 'uploads/onboarding_docs');

// Ensure the upload directory exists, create it if it doesn't
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer disk storage configuration for onboarding documents.
 */
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Create a unique, descriptive filename to prevent overwriting
        // Format: docType-userId-timestamp.extension
        const docType = req.body.documentType ? req.body.documentType.replace(/\s+/g, '_') : 'document';
        const userId = req.user.userId || 'unknown'; // Assumes user is authenticated
        const uniqueSuffix = Date.now() + path.extname(file.originalname);
        cb(null, `${docType}-${userId}-${uniqueSuffix}`);
    }
});

/**
 * File filter to validate uploaded documents.
 * We accept PDFs and common image formats.
 */
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedFileTypes = /pdf|jpeg|jpg|png/;
    const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedFileTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true); // Accept the file
    } else {
        cb(new Error('Invalid file type. Only PDF, JPG, and PNG files are allowed.'), false); // Reject the file
    }
};

/**
 * The configured multer instance for document uploads.
 */
const documentUpload = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 10 // 10 MB file size limit
    },
    fileFilter: fileFilter
});

export default documentUpload;