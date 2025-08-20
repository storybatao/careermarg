import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

import Employer from '../models/Employer.js';
import EmployerTeamMember from '../models/EmployerTeamMember.js';
import uploadLogo from '../middleware/logoUpload.js';
import { protectEmployer } from './employerAuthMiddleware.js'; 

import jobRoutes from './employer/jobRoutes.js';
import applicationRoutes from './employer/applicationRoutes.js';
import interviewRoutes from './employer/interviewRoutes.js';
import teamRoutes from './employer/teamRoutes.js';
import templateRoutes from './employer/templateRoutes.js';
import profileRoutes from './employer/profileRoutes.js';
import billingRoutes from './billingRoutes.js';
import analyticsRoutes from './employer/analyticsRoutes.js';
import talentPoolRoutes from './employer/talentPoolRoutes.js';
import roleRoutes from './employer/roleRoutes.js';
import offerLetterRoutes from './employer/offerLetterRoutes.js';
import onboardingRoutes from './onboardingRoutes.js';
import onboardingTaskRoutes from './onboardingTaskRoutes.js';
import employeeRoutes from './employer/employeeRoutes.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();


// --- UNPROTECTED TEAM LOGIN ROUTE ---
router.post('/team/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide both email and password.' });
        }

        const teamMember = await EmployerTeamMember.findOne({ email: email.trim().toLowerCase() }).populate('role');

        if (!teamMember) {
            const employerExists = await Employer.findOne({ email });
            if (employerExists) {
                return res.status(403).json({ message: 'You are the main employer. Please use the Employer Login page.' });
            }
            return res.status(401).json({ message: 'Invalid credentials.' });
        }
        
        const isMatch = await bcrypt.compare(password.trim(), teamMember.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const payload = {
            teamMemberId: teamMember._id,
            employerId: teamMember.employerId,
            email: teamMember.email,
            role: teamMember.role,
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET,
            { expiresIn: '8h' },
            (err, token) => {
                if (err) throw err;
                res.status(200).json({ token, teamMember: { id: teamMember._id, email: teamMember.email, role: teamMember.role, employerId: teamMember.employerId } });
            }
        );

    } catch (error) {
        console.error('Employer team member login error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});


// --- AUTHENTICATION MIDDLEWARE ---
router.use(protectEmployer);


// Route to handle logo upload
router.post('/profile/logo', uploadLogo.single('logo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded. Please select an image.' });
        }
        
        const logoUrl = `/uploads/logos/${req.file.filename}`;
        
        const updatedEmployer = await Employer.findByIdAndUpdate(
            req.employer._id,
            { companyLogo: logoUrl },
            { new: true }
        ).select('-password');

        res.status(200).json({
            message: 'Logo uploaded successfully!',
            employer: updatedEmployer
        });

    } catch (error) {
        console.error('Error uploading company logo:', error);
        res.status(500).json({ message: 'Server Error during logo upload.' });
    }
});


// --- MOUNTING THE PROTECTED ROUTE MODULES ---
router.use('/profile', profileRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/interviews', interviewRoutes);
router.use('/email-templates', templateRoutes);
router.use('/billing', billingRoutes);
router.use('/team', teamRoutes);
router.use('/roles', roleRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/talent-pool', talentPoolRoutes);
router.use('/offer-templates', offerLetterRoutes);
router.use('/onboarding', onboardingRoutes);
router.use('/onboarding-tasks', onboardingTaskRoutes);
router.use('/employees', employeeRoutes); // *** NEW CODE ADDED HERE ***

export default router;