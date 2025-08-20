import jwt from 'jsonwebtoken';
import Employer from '../models/Employer.js';

export const protectEmployer = async (req, res, next) => {
    let token;
    if (req.headers.authorization?.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            const employerId = decoded.role ? decoded.employerId : decoded.employerId;

            const employer = await Employer.findById(employerId).select('-password -__v').lean();

            if (!employer) {
                return res.status(401).json({ message: 'Not authorized, employer not found', code: 'EMPLOYER_NOT_FOUND' });
            }
            if (employer.status !== 'Approved') {
                return res.status(403).json({ message: `Account is ${employer.status}. Please contact admin.`, code: 'ACCOUNT_NOT_APPROVED' });
            }
            req.employer = employer;
            next();
        } catch (error) {
            const message = error.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
            res.status(401).json({ message, code: 'TOKEN_ERROR' });
        }
    } else {
        res.status(401).json({ message: 'Authorization token required', code: 'NO_TOKEN' });
    }
};