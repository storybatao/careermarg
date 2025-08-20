import express from 'express';
import jwt from 'jsonwebtoken'; // Import jwt
import Employer from '../models/Employer.js'; // Import Employer model
import { generateAuthUrl, getTokensFromCode } from '../utils/googleAuth.js';

const router = express.Router();

// --- MIDDLEWARE DEFINED DIRECTLY IN THIS FILE TO FIX THE ERROR ---
const protectEmployerForRedirect = async (req, res, next) => {
    let token = req.query.token; // Read token from URL query parameter

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const employer = await Employer.findById(decoded.employerId).select('-password -__v').lean();

            if (!employer) {
                return res.status(401).json({ message: 'Not authorized, employer not found', code: 'EMPLOYER_NOT_FOUND' });
            }
            if (employer.status !== 'Approved') {
                return res.status(403).json({ message: `Account is ${employer.status}. Please contact admin.`, code: 'ACCOUNT_NOT_APPROVED' });
            }
            req.employer = employer; // Attach employer to the request
            next();
        } catch (error) {
            console.error('Token verification error:', error.message);
            const message = error.name === 'TokenExpiredError' ? 'Token expired, please login again' : 'Invalid token';
            res.status(401).json({ message, code: 'TOKEN_ERROR' });
        }
    } else {
        res.status(401).json({ message: 'Authorization token required', code: 'NO_TOKEN' });
    }
};

/**
 * @route   GET /api/auth/google
 * @desc    Initiates the Google OAuth flow for an employer
 * @access  Private (Employer)
 */
router.get('/', protectEmployerForRedirect, (req, res) => {
    const authUrl = generateAuthUrl(req.employer._id.toString());
    res.redirect(authUrl);
});

/**
 * @route   GET /api/auth/google/callback
 * @desc    Callback URL for Google OAuth flow
 * @access  Public
 */
router.get('/callback', async (req, res) => {
    const { code, state } = req.query;

    try {
        if (!code || !state) {
            throw new Error('Missing code or state from Google callback.');
        }

        const employerId = state;
        const tokens = await getTokensFromCode(code);

        await Employer.findByIdAndUpdate(employerId, {
            google_access_token: tokens.access_token,
            google_refresh_token: tokens.refresh_token,
        });

        res.redirect('http://localhost:5173/employer-dashboard/settings?google_auth=success');

    } catch (error) {
        console.error('Error during Google OAuth callback:', error);
        res.redirect('http://localhost:5173/employer-dashboard/settings?google_auth=error');
    }
});

export default router;