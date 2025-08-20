import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Employer from '../models/Employer.js';
import EmployerTeamMember from '../models/EmployerTeamMember.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();

// @desc    Register a new employer
// @route   POST /api/public/employer/register
// @access  Public
router.post('/register', async (req, res) => {
    try {
        const { companyName, email, password, mobileNumber } = req.body;

        if (!companyName || !email || !password || !mobileNumber) {
            return res.status(400).json({ message: 'All fields are required.' });
        }

        const employerExists = await Employer.findOne({ email });
        if (employerExists) {
            return res.status(400).json({ message: 'An employer with this email already exists.' });
        }

        const newEmployer = new Employer({ companyName, email, password, mobileNumber });
        await newEmployer.save();
        
        const createdEmployer = await Employer.findById(newEmployer._id).select('-password');

        if (req.io) {
            req.io.to('super-admins').emit('newActivity', {
                type: 'NEW_EMPLOYER',
                message: `${createdEmployer.companyName} has registered and is pending approval.`,
                timestamp: new Date(),
            });
        }

        res.status(201).json({
            message: 'Registration successful! Your account is pending approval from an admin.',
            employer: createdEmployer
        });

    } catch (error) {
        console.error('Error during employer registration:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Login an employer
// @route   POST /api/public/employer/login
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide both email and password.' });
        }

        const employer = await Employer.findOne({ email });

        // *** NEW CODE ADDED HERE: Check if a team member is trying to log in ***
        if (!employer) {
            const teamMemberExists = await EmployerTeamMember.findOne({ email });
            if (teamMemberExists) {
                return res.status(403).json({ message: 'You are a team member. Please use the Team Member Login page.' });
            }
            return res.status(401).json({ message: 'Invalid credentials.' });
        }
        // *** END OF NEW CODE ***

        if (employer.status !== 'Approved') {
            return res.status(403).json({ message: `Your account is currently ${employer.status}. You cannot log in until it is approved.` });
        }

        const isMatch = await bcrypt.compare(password, employer.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const payload = {
            employerId: employer._id,
            email: employer.email,
            companyName: employer.companyName
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '8h' },
            (err, token) => {
                if (err) throw err;
                res.status(200).json({
                    token,
                    employer: {
                        id: employer._id,
                        email: employer.email,
                        companyName: employer.companyName
                    }
                });
            }
        );

    } catch (error) {
        console.error('Employer login error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;