import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Define the absolute path for the uploads directory
const uploadDir = path.join(process.cwd(), 'uploads/resumes');

// Ensure the upload directory exists, create it if it doesn't
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer disk storage configuration.
 * This tells multer where to save the files and how to name them.
 */
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // The folder where resumes will be stored
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Create a unique filename to prevent overwriting
        // Format: fieldname-timestamp.extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

/**
 * File filter to validate uploaded files.
 * We only want to accept common document formats for resumes.
 */
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedFileTypes = /pdf|doc|docx/;
    // Check the extension and the mimetype
    const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedFileTypes.test(file.mimetype);

    if (mimetype && extname) {
        // Accept the file
        return cb(null, true);
    } else {
        // Reject the file
        cb(new Error('Error: Only .pdf, .doc, and .docx files are allowed!'), false);
    }
};

/**
 * The configured multer instance.
 * We set limits for security and resource management.
 */
const uploadResume = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 5 // 5 MB file size limit
    },
    fileFilter: fileFilter
});

export default uploadResume;
