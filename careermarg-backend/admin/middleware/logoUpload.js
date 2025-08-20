import multer from 'multer';
import path from 'path';
import fs from 'fs';

// --- THIS PATH IS NOW CORRECTED ---
// It now correctly points to the main 'uploads/logos' directory, one level up from the 'admin' folder.
const uploadDir = path.join(process.cwd(), 'uploads', 'logos');

// Ensure the upload directory exists, create it if it doesn't
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

/**
 * Multer disk storage configuration for company logos.
 */
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Create a unique filename: employerId-timestamp.extension
        const uniqueSuffix = Date.now();
        cb(null, `${req.employer._id}-${uniqueSuffix}${path.extname(file.originalname)}`);
    }
});

/**
 * File filter to validate that uploaded files are images.
 */
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedFileTypes = /jpeg|jpg|png|gif|svg/;
    // Check the extension and the mimetype
    const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedFileTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true); // Accept the file
    } else {
        cb(new Error('Error: Only image files (jpeg, jpg, png, gif, svg) are allowed!'), false); // Reject the file
    }
};

/**
 * The configured multer instance for logo uploads.
 */
const uploadLogo = multer({
    storage: storage,
    limits: {
        fileSize: 1024 * 1024 * 2 // 2 MB file size limit
    },
    fileFilter: fileFilter
});

export default uploadLogo;