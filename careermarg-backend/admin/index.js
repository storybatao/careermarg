// careermarg-backend/admin/index.js

// --- MERGED IMPORTS ---
// Imports from original index.js and server.js
import 'dotenv/config'; // From server.js, for process.env
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import config from './config/config.js';
import path from 'path';
import { fileURLToPath } from 'url';
import http from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import puppeteer from 'puppeteer'; // From server.js
import bcrypt from 'bcryptjs'; // From server.js
import nodemailer from 'nodemailer'; // From server.js
import crypto from 'crypto'; // From server.js
import fs from 'fs'; // From server.js
import logToFile from './utils/logger.js'; // From server.js
import onboardingRoutes from './routes/onboardingRoutes.js';

// Main async function to load everything and start the server
async function startUnifiedServer() {
    console.log('[DEBUG] --- Starting Model & Route Loading for Unified Server ---');

    // --- MERGED MODEL LOADING ---
    // All models from both files are loaded here. Paths are adjusted for admin/index.js
    const User = (await import('./models/User.js')).default;
    const AdminUser = (await import('./models/AdminUser.js')).default;
    const Role = (await import('./models/Role.js')).default;
    const Job = (await import('./models/Job.js')).default;
    const Application = (await import('./models/Application.js')).default;
    const Career = (await import('./models/Career.js')).default;
    const Employer = (await import('./models/Employer.js')).default;
    const ResumeVersion = (await import('./models/ResumeVersion.js')).default;
    const QuizResult = (await import('./models/QuizResult.js')).default;
    const College = (await import('./models/College.js')).default;
    const Scholarship = (await import('./models/Scholarship.js')).default;
    //const bannerRoutes = (await import('./routes/bannerRoutes.js')).default;
    const marketingRoutes = (await import('./routes/marketingRoutes.js')).default;
    const publicMarketingRoutes = (await import('./routes/publicMarketingRoutes.js')).default;
    const publicApplicationRoutes = (await import('./routes/publicApplicationRoutes.js')).default;
    

    await import('./models/Question.js');
    await import('./models/Challenge.js');
    await import('./models/Resource.js');

    console.log('[DEBUG] --- Finished Model Loading ---');


    // --- MERGED ROUTE LOADING ---
    // All routes from both files are loaded here. Paths are adjusted.
    const adminAuthRoutes = (await import('./routes/authRoutes.js')).default;
    const roleRoutes = (await import('./routes/roleRoutes.js')).default;
    const contentRoutes = (await import('./routes/contentRoutes.js')).default;
    const adminJobRoutes = (await import('./routes/adminJobRoutes.js')).default;
    const publicJobRoutes = (await import('./routes/publicJobRoutes.js')).default;
    const applicationRoutes = (await import('./routes/applicationRoutes.js')).default; // User-facing
    const adminApplicationRoutes = (await import('./routes/adminApplicationRoutes.js')).default; // Admin-facing
    const employerRoutes = (await import('./routes/employerRoutes.js')).default;
    const publicEmployerRoutes = (await import('./routes/publicEmployerRoutes.js')).default;
    const employerProtectedRoutes = (await import('./routes/employerProtectedRoutes.js')).default;
    const googleAuthRoutes = (await import('./routes/googleAuthRoutes.js')).default;
    const teamHubRoutes = (await import('./routes/teamHubRoutes.js')).default;
    const supportRoutes = (await import('./routes/supportRoutes.js')).default;
    const adminSupportRoutes = (await import('./routes/adminSupportRoutes.js')).default;
    const dashboardRoutes = (await import('./routes/dashboardRoutes.js')).default;
    const broadcastRoutes = (await import('./routes/broadcastRoutes.js')).default;
    const couponRoutes = (await import('./routes/couponRoutes.js')).default;
    const notificationRoutes = (await import('./routes/notificationRoutes.js')).default;
    const bannerRoutes = (await import('./routes/bannerRoutes.js')).default; // *** NEW CODE ADDED HERE ***
    // Routes from server.js
    const careerRoutes = (await import('./routes/careerRoutes.js')).default;
    const userRoutes = (await import('./routes/userRoutes.js')).default;
    const skillsRoutes = (await import('./routes/skills.js')).default;
    const psychometricRoutes = (await import('./routes/psychometricRoutes.js')).default;
    console.log('[DEBUG] --- Finished Route Loading ---');

    // --- UNIFIED SERVER SETUP ---
    const app = express();
    const PORT = config.ADMIN_PORT; // Using the single 4000 port from the admin config
    const httpServer = http.createServer(app);
    const io = new Server(httpServer, {
        cors: {
            origin: ["http://localhost:5173", "http://localhost:3001"], // Supports both frontends
            methods: ["GET", "POST", "PUT", "DELETE"]
        }
    });

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    // --- HELPERS & TRANSPORTER FROM server.js ---
    const transporter = nodemailer.createTransport({
      host: process.env.NODEMAILER_HOST,
      port: process.env.NODEMAILER_PORT,
      secure: process.env.NODEMAILER_PORT == 465,
      auth: {
        user: process.env.NODEMAILER_USER,
        pass: process.env.NODEMAILER_PASS,
      },
    });

    const authenticateToken = (req, res, next) => {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      if (token == null) {
        return res.status(401).json({ message: 'Authentication token required.' });
      }
      jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
          return res.status(403).json({ message: 'Invalid or expired token.' });
        }
        req.user = { ...user, _id: user.userId };
        next();
      });
    };

    // --- UNIFIED MIDDLEWARE CONFIGURATION ---
    app.use(cors({
        origin: function (origin, callback) {
            const allowedOrigins = ['http://localhost:5173', 'http://localhost:3001'];
            if (!origin || allowedOrigins.indexOf(origin) !== -1) {
                callback(null, true);
            } else {
                callback(new Error('Not allowed by CORS'));
            }
        },
        credentials: true
    }));

    app.use(express.json({ limit: '10mb' }));
    mongoose.set('debug', true);

    // Attach Socket.IO instance to every request
    app.use((req, res, next) => {
        req.io = io;
        next();
    });

    // Static file serving
    app.use('/uploads/resumes', express.static(path.join(__dirname, 'uploads', 'resumes')));
    //app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
    app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

    // --- DATABASE CONNECTION ---
    try {
        await mongoose.connect(config.MONGO_URI, {});
        console.log('✅ Unified Server: MongoDB connected successfully!');
    } catch (err) {
        console.error('❌ Unified Server: MongoDB connection error:', err);
    }

    mongoose.connection.on('connected', () => {
        console.log('[DEBUG] Mongoose connection is in "connected" state.');
        console.log('Registered Models:', mongoose.modelNames());
        setupSuperAdmin(Role, AdminUser, config);
    });

    // --- DIRECTLY DEFINED ROUTES FROM server.js (COMPLETE) ---
    app.post('/api/auth/register', async (req, res) => {
      logToFile('--- Register route hit ---');
      const { name, email, password, phoneNumber } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, Email, and password are required.' });
      }
      try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          return res.status(409).json({ message: 'User with this email already exists.' });
        }
        const newUser = new User({ name, email, password, phoneNumber });
        await newUser.save();
        logToFile(`[Auth] User registered successfully: ${newUser.email}, ID: ${newUser._id}`);
        logToFile(`[Auth] New user object: ${JSON.stringify(newUser)}`);
        let token = null;
        try {
          token = jwt.sign(
            { userId: newUser._id, email: newUser.email, name: newUser.name, subscriptionStatus: newUser.subscriptionStatus, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
          );
          logToFile(`[Auth] JWT token generated: ${token}`);
        } catch (jwtError) {
          logToFile(`[Auth] JWT generation error: ${jwtError}`);
        }
        res.status(201).json({
          message: 'User registered successfully!',
          token,
          user: { userId: newUser._id, name: newUser.name, email: newUser.email, phoneNumber: newUser.phoneNumber, subscriptionStatus: newUser.subscriptionStatus, role: newUser.role }
        });
      } catch (error) {
        console.error('[Auth] Registration error:', error);
        logToFile(`[Auth] Registration error: ${error}`);
        res.status(500).json({ message: 'Server error during registration.', error: error.message });
      }
    });

    app.post('/api/auth/login', async (req, res) => {
      const { email, password } = req.body;
      logToFile(`[Auth] Login attempt for email: ${email}`);
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required.' });
      }
      try {
        const user = await User.findOne({ email });
        if (!user) {
          logToFile(`[Auth] Login failed: User not found for email ${email}.`);
          return res.status(400).json({ message: 'Invalid credentials (email not found).' });
        }
        logToFile(`[Auth] Stored hash for ${email}: ${user.password}`);
        logToFile(`[Auth] Incoming password: ${password}`);
        let isMatch = false;
        try {
          isMatch = await user.comparePassword(password);
          logToFile(`[Auth] bcrypt.compare result for ${email}: ${isMatch}`);
        } catch (err) {
          logToFile(`[Auth] bcrypt.compare error for ${email}: ${err}`);
        }
        if (!isMatch) {
          logToFile(`[Auth] Login failed: Incorrect password for email ${email}.`);
          return res.status(400).json({ message: 'Invalid credentials (password mismatch).' });
        }
        const token = jwt.sign(
          { userId: user._id, email: user.email, name: user.name, subscriptionStatus: user.subscriptionStatus, role: user.role },
          process.env.JWT_SECRET,
          { expiresIn: '24h' }
        );
        logToFile(`[Auth] User logged in successfully: ${user.email}, ID: ${user._id}`);
        logToFile(`[Auth] JWT token generated: ${token}`);
        res.status(200).json({
          message: 'Logged in successfully!',
          token,
          user: { userId: user._id, name: user.name, email: user.email, phoneNumber: user.phoneNumber, subscriptionStatus: user.subscriptionStatus, role: user.role }
        });
      } catch (error) {
        console.error('[Auth] Login error:', error);
        logToFile(`[Auth] Login error: ${error}`);
        res.status(500).json({ message: 'Server error during login.', error: error.message });
      }
    });

    app.get('/api/user/status', authenticateToken, (req, res) => {
      res.status(200).json({
        message: 'User status retrieved successfully.',
        user: { userId: req.user.userId, name: req.user.name, email: req.user.email, subscriptionStatus: req.user.subscriptionStatus, role: req.user.role }
      });
    });

    app.get('/api/user/dashboard', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select(
          'name email stream state quizResultSummary psychometricResultSummary totalSkills completedSkills timelineEvents referralBalance unreadAlerts resumes quizHistory role isDiscoverable'
        );
        if (!user) {
          return res.status(404).json({ message: 'User data not found.' });
        }
        const dashboardData = {
          name: user.name,
          email: user.email,
          stream: user.stream || 'Not set',
          state: user.state || 'Not set',
          quizResultSummary: user.quizResultSummary,
          psychometricResultSummary: user.psychometricReport ? 'Psychometric report available.' : 'No psychometric report yet.',
          totalSkills: user.totalSkills,
          completedSkills: user.completedSkills,
          timelineEvents: user.timelineEvents,
          referralBalance: user.referralBalance,
          unreadAlerts: user.unreadAlerts,
          userId: user._id,
          resumes: user.resumes,
          quizHistory: user.quizHistory,
          role: user.role,
          isDiscoverable: user.isDiscoverable,
        };
        res.status(200).json(dashboardData);
      } catch (error) {
        console.error('[GET /api/user/dashboard] Error fetching dashboard data:', error);
        res.status(500).json({ message: 'Server error fetching dashboard data.', error: error.message });
      }
    });

    app.post('/api/auth/forgot-password', async (req, res) => {
      const { email } = req.body;
      try {
        const user = await User.findOne({ email });
        if (!user) {
          return res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
        }
        const resetToken = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000;
        await user.save();
        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
        const mailOptions = {
          to: user.email,
          from: process.env.NODEMAILER_USER,
          subject: 'Password Reset Request for CareerMarg',
          html: `<p>You are receiving this because you (or someone else) have requested the reset of the password for your account on CareerMarg.</p><p>Please click on the following link, or paste this into your browser to complete the process:</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>This link will expire in 1 hour.</p><p>If you did not request this, please ignore this email and your password will remain unchanged.</p><p>Thank you,<br/>The CareerMarg Team</p>`,
        };
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'If a user with that email exists, a password reset link has been sent.' });
      } catch (err) {
        console.error('Forgot password error:', err.message);
        res.status(500).json({ message: 'Error processing your request. Please try again later.' });
      }
    });

    app.post('/api/auth/reset-password/:token', async (req, res) => {
      const { token } = req.params;
      const { newPassword } = req.body;
      try {
        const user = await User.findOne({
          resetPasswordToken: token,
          resetPasswordExpires: { $gt: Date.now() },
        });
        if (!user) {
          return res.status(400).json({ message: 'Password reset token is invalid or has expired.' });
        }
        if (!newPassword || newPassword.length < 6) {
          return res.status(400).json({ message: 'New password must be at least 6 characters long.' });
        }
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        const mailOptions = {
          to: user.email,
          from: process.env.NODEMAILER_USER,
          subject: 'Your CareerMarg password has been changed',
          html: `<p>Hello,</p><p>This is a confirmation that the password for your CareerMarg account (${user.email}) has just been changed.</p><p>If you did not make this change, please contact support immediately.</p><p>Thank you,<br/>The CareerMarg Team</p>`,
        };
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Password has been reset successfully.' });
      } catch (err) {
        console.error('Reset password error:', err.message);
        res.status(500).json({ message: 'Error resetting password.' });
      }
    });

    app.get('/api/debug-test', (req, res) => {
      res.status(200).send('Debug test route is working!');
    });

    app.post('/api/generate-pdf', authenticateToken, async (req, res) => {
      const { html, filename } = req.body;
      if (!html) {
        return res.status(400).send('HTML content is required.');
      }
      let browser;
      try {
        browser = await puppeteer.launch({
          headless: true,
          args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
        const page = await browser.newPage();
        await page.setContent(html, {
          waitUntil: 'networkidle0'
        });
        const pdfBuffer = await page.pdf({
          format: 'A4',
          printBackground: true,
          margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' }
        });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=\"${filename || 'resume.pdf'}\"`);
        res.send(pdfBuffer);
      } catch (error) {
        console.error('Error generating PDF:', error);
        res.status(500).send('Failed to generate PDF.');
      } finally {
        if (browser) {
          await browser.close();
        }
      }
    });
    
    app.get('/api/careers', async (req, res) => {
      try {
        const careers = await Career.find({});
        res.json(careers);
      } catch (err) {
        console.error('Error fetching careers:', err);
        res.status(500).json({ message: 'Failed to fetch careers data.' });
      }
    });

    app.get('/api/careers/:id', async (req, res) => {
      try {
        const careerId = req.params.id;
        const career = await Career.findOne({ id: careerId });
        if (!career) {
          return res.status(404).json({ message: 'Career not found' });
        }
        res.json(career);
      } catch (err) {
        console.error('Error fetching single career:', err);
        res.status(500).json({ message: 'Failed to fetch career details' });
      }
    });

    app.post('/api/careers', authenticateToken, async (req, res) => {
      const career = new Career({
        name: req.body.name,
        hindiName: req.body.hindiName,
        tagline: req.body.tagline,
        hindiTagline: req.body.hindiTagline,
        description: req.body.description,
        hindiDescription: req.body.hindiDescription,
        image: req.body.image,
        averageSalary: req.body.averageSalary,
        entryLevelSalary: req.body.entryLevelSalary,
        midCareerSalary: req.body.midCareerSalary,
        seniorLevelSalary: req.body.seniorSalary,
        growthRate: req.body.growthRate,
        educationRequirements: req.body.educationRequirements,
        skillsRequired: req.body.skillsRequired,
        jobOutlook: req.body.jobOutlook,
        relatedCareers: req.body.relatedCareers,
        responsibilities: req.body.responsibilities,
        careerPath: req.body.careerPath,
        industry: req.body.industry,
        type: req.body.type,
        keywords: req.body.keywords,
        icon: req.body.icon,
        stream: req.body.stream,
        id: req.body.id
      });
      try {
        const newCareer = await career.save();
        res.status(201).json(newCareer);
      } catch (err) {
        console.error('Error in POST /api/careers:', err);
        res.status(400).json({ message: err.message });
      }
    });

    app.put('/api/careers/:id', authenticateToken, async (req, res) => {
      const { title, description, requirements, responsibilities, averageSalary, growthProspects } = req.body;
      try {
        const updatedCareer = await Career.findByIdAndUpdate(
          req.params.id,
          { title, description, requirements, responsibilities, averageSalary, growthProspects },
          { new: true }
        );
        if (!updatedCareer) {
          return res.status(404).json({ message: 'Career not found.' });
        }
        res.status(200).json(updatedCareer);
      } catch (error) {
        console.error('Error updating career:', error);
        res.status(500).json({ message: 'Server error updating career.' });
      }
    });

    app.delete('/api/careers/:id', authenticateToken, async (req, res) => {
      try {
        const deletedCareer = await Career.findByIdAndDelete(req.params.id);
        if (!deletedCareer) {
          return res.status(404).json({ message: 'Career not found.' });
        }
        res.status(200).json({ message: 'Career deleted successfully.' });
      } catch (error) {
        console.error('Error deleting career:', error);
        res.status(500).json({ message: 'Server error deleting career.' });
      }
    });

    app.get('/api/resumes', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const resumes = await ResumeVersion.find({ userId }).select('_id versionName updatedAt').sort({ updatedAt: -1 });
        const result = resumes.map(resume => ({
          id: resume._id,
          versionName: resume.versionName,
          updatedAt: resume.updatedAt
        }));
        res.json(result);
      } catch (err) {
        console.error('Error fetching all resumes metadata:', err);
        res.status(500).json({ message: 'Failed to fetch resumes metadata.' });
      }
    });

    app.get('/api/resumes/:resumeId', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const resumeId = req.params.resumeId;
        const resume = await ResumeVersion.findOne({ _id: resumeId, userId });
        if (!resume) {
          return res.status(404).json({ message: 'Resume not found or unauthorized.' });
        }
        res.json(resume);
      } catch (err) {
        console.error('Error fetching specific resume:', err);
        res.status(500).json({ message: 'Failed to fetch resume data.' });
      }
    });

    app.post('/api/resumes', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const { versionName, resumeData } = req.body;
        if (!versionName || !resumeData) {
          return res.status(400).json({ message: 'Version name and resume data are required.' });
        }
        const existingResume = await ResumeVersion.findOne({ userId, versionName });
        if (existingResume) {
          return res.status(409).json({ message: 'A resume with this name already exists. Please choose a different name or update the existing one.' });
        }
        const newResume = new ResumeVersion({ userId, versionName, resumeData });
        const result = await newResume.save();
        await User.findByIdAndUpdate(userId, { $push: { resumes: result._id } });
        res.status(201).json({ message: 'Resume saved successfully!', resumeId: result._id, resume: result.resumeData });
      } catch (err) {
        console.error('Error saving new resume:', err);
        if (err.code === 11000) {
          return res.status(409).json({ message: 'A resume with this name already exists for your account.' });
        }
        res.status(500).json({ message: 'Failed to save new resume data.', error: err.message });
      }
    });

    app.put('/api/resumes/:resumeId', authenticateToken, async (req, res) => {
      try {
        const resumeId = req.params.resumeId;
        const userId = req.user.userId;
        const { versionName, resumeData } = req.body;
        if (!resumeData) {
          return res.status(400).json({ message: 'Resume data is required for update.' });
        }
        if (versionName) {
          const existingResumeWithNewName = await ResumeVersion.findOne({
            userId: userId,
            versionName: versionName,
            _id: { $ne: resumeId }
          });
          if (existingResumeWithNewName) {
            return res.status(409).json({ message: 'Another resume with this name already exists. Please choose a different name.' });
          }
        }
        const updatedResume = await ResumeVersion.findOneAndUpdate(
          { _id: resumeId, userId: userId },
          { $set: { resumeData: resumeData, versionName: versionName || 'Untitled Resume' } },
          { new: true, runValidators: true }
        );
        if (!updatedResume) {
          return res.status(404).json({ message: 'Resume not found or does not belong to this user.' });
        }
        res.status(200).json({ message: 'Resume updated successfully!', resume: updatedResume.resumeData });
      } catch (err) {
        console.error('Error updating resume:', err);
        res.status(500).json({ message: 'Failed to update resume data.', error: err.message });
      }
    });

    app.delete('/api/resumes/:resumeId', authenticateToken, async (req, res) => {
      try {
        const resumeId = req.params.resumeId;
        const userId = req.user.userId;
        const result = await ResumeVersion.findOneAndDelete({ _id: resumeId, userId });
        if (!result) {
          return res.status(404).json({ message: 'Resume not found or does not belong to this user.' });
        }
        await User.findByIdAndUpdate(userId, { $pull: { resumes: resumeId } });
        res.status(200).json({ message: 'Resume deleted successfully!' });
      } catch (err) {
        console.error('Error deleting resume:', err);
        res.status(500).json({ message: 'Failed to delete resume.', error: err.message });
      }
    });

    app.post('/api/resumes/publish', authenticateToken, async (req, res) => {
        const { html } = req.body;
        const userId = req.user.userId;
        if (!html) {
            return res.status(400).json({ message: 'HTML content is required to publish a resume.' });
        }
        let browser;
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'networkidle0' });
            const pdfBuffer = await page.pdf({ format: 'A4', printBackground: true });
            const uploadsDir = path.join(__dirname, 'uploads', 'resumes');
            if (!fs.existsSync(uploadsDir)) {
                fs.mkdirSync(uploadsDir, { recursive: true });
            }
            const uniqueFilename = `${userId}-${Date.now()}.pdf`;
            const filePath = path.join(uploadsDir, uniqueFilename);
            fs.writeFileSync(filePath, pdfBuffer);
            const publicUrl = `/uploads/resumes/${uniqueFilename}`;
            const user = await User.findByIdAndUpdate(userId, {
                $set: { primaryResumeUrl: publicUrl, isDiscoverable: true }
            }, { new: true });
            console.log(`[Resume Publish] Successfully published resume for user ${userId} at ${publicUrl}`);
            
            if (req.io) {
                const candidateData = {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    skills: user.trackedSkills.map(s => s.skillName),
                    resumeUrl: user.primaryResumeUrl
                };
                req.io.to('employers').emit('new-candidate-discoverable', candidateData);
                console.log(`[Socket.io] Emitted 'new-candidate-discoverable' to employers room for user: ${user.email}`);
            }
    
            res.status(200).json({ 
                message: 'Resume published successfully!', 
                resumeUrl: publicUrl 
            });
        } catch (error) {
            console.error('Error publishing resume:', error);
            res.status(500).json({ message: 'Failed to publish resume.', error: error.message });
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    });

    app.post('/api/quiz-results', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const { quizAnswers, userInfo, quizLanguage, recommendedCareers, personalityInsights, skillsToFocus } = req.body;
        if (!quizAnswers || !userInfo || !quizLanguage) {
          return res.status(400).json({ message: 'Missing required quiz result data.' });
        }
        let quizResult = await QuizResult.findOne({ userId: new mongoose.Types.ObjectId(userId) });
        if (quizResult) {
          quizResult.quizAnswers = quizAnswers;
          quizResult.userInfo = userInfo;
          quizResult.quizLanguage = quizLanguage;
          quizResult.recommendedCareers = recommendedCareers;
          quizResult.personalityInsights = personalityInsights;
          quizResult.skillsToFocus = skillsToFocus;
          await quizResult.save();
          await User.findByIdAndUpdate(userId, { quizResultSummary: 'Quiz results available.' });
          res.status(200).json({ message: 'Quiz results updated successfully!', quizResultId: quizResult._id });
        } else {
          const newQuizResult = new QuizResult({
            userId: new mongoose.Types.ObjectId(userId),
            quizAnswers,
            userInfo,
            quizLanguage,
            recommendedCareers,
            personalityInsights,
            skillsToFocus,
          });
          await newQuizResult.save();
          await User.findByIdAndUpdate(userId, { quizResultSummary: 'Quiz results available.' });
          res.status(201).json({ message: 'Quiz results saved successfully!', quizResultId: newQuizResult._id });
        }
      } catch (error) {
        console.error('[POST /api/quiz-results] Error saving/updating quiz results:', error);
        res.status(500).json({ message: 'Failed to save/update quiz results.', error: error.message });
      }
    });

    app.get('/api/quiz-results', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const quizResult = await QuizResult.findOne({ userId: new mongoose.Types.ObjectId(userId) });
        if (!quizResult) {
          return res.status(404).json({ message: 'No quiz results found for this user.' });
        }
        res.status(200).json(quizResult);
      } catch (error) {
        console.error('[GET /api/quiz-results] Error fetching quiz results:', error);
        res.status(500).json({ message: 'Failed to fetch quiz results.', error: error.message });
      }
    });

    app.post('/api/send-results-email', authenticateToken, async (req, res) => {
      const { userName, userEmail, quizLanguage, recommendedCareers, personalityInsights, skillsToFocus } = req.body;
      if (!userEmail || !userName || !recommendedCareers || !personalityInsights || !skillsToFocus) {
        return res.status(400).json({ message: 'Missing required data for sending email.' });
      }
      try {
        const careerSectionTitle = quizLanguage === 'hindi' ? 'करियर सिफ़ारिशें' : 'Career Recommendations';
        const personalitySectionTitle = quizLanguage === 'hindi' ? 'आपके व्यक्तित्व की अंतर्दृष्टि' : 'Your Personality Insights';
        const skillsSectionTitle = quizLanguage === 'hindi' ? 'ध्यान केंद्रित करने के लिए कौशल' : 'Skills to Focus On';
        const nextStepsSectionTitle = quizLanguage === 'hindi' ? 'आपके अगले कदम' : 'Your Next Steps';
        const renderCareers = recommendedCareers.map(career => `<div style="margin-bottom: 15px; padding: 10px; border: 1px solid #e0e7ff; border-radius: 8px; background-color: #f0f4ff;"><h3 style="font-size: 1.1rem; font-weight: bold; color: #312e81; margin-bottom: 5px;">${quizLanguage === 'hindi' ? career.hindiName : career.name}</h3><p style="color: #4b5563; font-size: 0.85rem; margin-bottom: 5px;">${quizLanguage === 'hindi' ? career.hindiSummary : career.summary}</p><p style="color: #1e40af; font-weight: 500; font-size: 0.85rem;">${career.salaryRange}</p></div>`).join('');
        const renderPersonality = personalityInsights.length > 0 ? personalityInsights.map(insight => `<div style="margin-bottom: 10px; padding: 8px; border: 1px solid #e9d5ff; border-radius: 6px; background-color: #f3e8ff;"><p style="font-weight: bold; color: #5b21b6; font-size: 0.9rem;">${insight.trait}</p><p style="font-size: 0.8rem; color: #4c1d95;">${insight.description}</p></div>`).join('') : `<p style="color: #6b7280; font-size: 0.85rem;">${quizLanguage === 'hindi' ? 'कोई व्यक्तित्व अंतर्दृष्टि उपलब्ध नहीं है।' : 'No personality insights available.'}</p>`;
        const renderSkills = skillsToFocus.length > 0 ? skillsToFocus.map(skill => `<div style="margin-bottom: 10px; padding: 8px; border: 1px solid #dcfce7; border-radius: 6px; background-color: #f0fdf4;"><p style="font-weight: bold; color: #16a34a; font-size: 0.9rem;">${skill.skill}</p><p style="font-size: 0.8rem; color: #15803d;">${skill.reason}</p></div>`).join('') : `<p style="color: #6b7280; font-size: 0.85rem;">${quizLanguage === 'hindi' ? 'कोई कौशल सिफ़ारिशें उपलब्ध नहीं हैं।' : 'No skill recommendations available.'}</p>`;
        const renderNextSteps = quizLanguage === 'hindi' ? `<ul style="list-style-type: disc; margin-left: 20px; font-size: 0.9rem; color: #4b5563;"><li>"करियर एक्सप्लोर करें" बटन पर क्लिक करके अपनी अनुशंसित करियर के बारे में विस्तृत जानकारी प्राप्त करें।</li><li>अपने चुने हुए करियर पथ में उत्कृष्टता प्राप्त करने के लिए आवश्यक कौशल विकसित करने पर ध्यान दें।</li><li>हमारे अन्य टूल जैसे रेज़्यूमे बिल्डर और एसओपी जनरेटर का उपयोग करें।</li><li>नवीनतम अपडेट और अवसरों के लिए हमारे व्हाट्सएप अलर्ट के लिए साइन अप करें।</li></ul>` : `<ul style="list-style-type: disc; margin-left: 20px; font-size: 0.9rem; color: #4b5563;"><li>Click on "Explore Career" button for detailed information on your recommended careers.</li><li>Focus on developing the necessary skills for your chosen career path.</li><li>Utilize our other tools like Resume Builder and SOP Generator.</li><li>Sign up for our WhatsApp Alerts for the latest updates and opportunities.</li></ul>`;
        const emailHtml = `<!DOCTYPE html><html lang="${quizLanguage === 'hindi' ? 'hi' : 'en'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${quizLanguage === 'hindi' ? 'आपकी करियर रिपोर्ट' : 'Your Career Report'}</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet"><style>body{font-family:'Inter',sans-serif;line-height:1.6;color:#333;margin:0;padding:20px;background-color:#f8fafc}.container{max-width:600px;margin:0 auto;background-color:#fff;padding:30px;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.08);border:1px solid #e2e8f0}h1{font-size:2rem;color:#1e3a8a;text-align:center;margin-bottom:10px}h2{font-size:1.5rem;color:#3b82f6;border-bottom:1px solid #bfdbfe;padding-bottom:5px;margin-top:25px;margin-bottom:15px}p{margin-bottom:8px}.section-content{margin-top:15px}.footer{text-align:center;margin-top:30px;font-size:0.75rem;color:#6b7280}</style></head><body><div class="container"><div style="text-align:center;margin-bottom:20px"><img src="https://placehold.co/120x40/3b82f6/ffffff?text=CareerMarg" alt="CareerMarg Logo" style="max-width:120px;margin-bottom:15px"><h1>${quizLanguage === 'hindi' ? 'आपकी करियर क्विज़ रिपोर्ट' : 'Your Career Quiz Report'}</h1><p style="font-size:0.9rem;color:#4b5563">${quizLanguage === 'hindi' ? 'नमस्ते,' : 'Hello,'} ${userName}!</p><p style="font-size:0.9rem;color:#4b5563">${quizLanguage === 'hindi' ? 'यह आपकी करियरमार्गा क्विज़ रिपोर्ट है।' : 'This is your CareerMarg quiz report.'}</p></div><h2>${careerSectionTitle}</h2><div class="section-content">${renderCareers}</div>${personalityInsights.length > 0 ? `<h2>${personalitySectionTitle}</h2><div class="section-content">${renderPersonality}</div>` : ''}${skillsToFocus.length > 0 ? `<h2>${skillsSectionTitle}</h2><div class="section-content">${renderSkills}</div>` : ''}<h2>${nextStepsSectionTitle}</h2><div class="section-content">${renderNextSteps}</div><div class="footer"><p>&copy; ${new Date().getFullYear()} CareerMarg. All rights reserved.</p><p>${quizLanguage === 'hindi' ? 'यह रिपोर्ट करियरमार्गा क्विज़ के आधार पर जेनरेट की गई है।' : 'This report is generated based on the CareerMarg quiz.'}</p></div></div></body></html>`;
        const mailOptions = {
          to: userEmail,
          from: process.env.NODEMAILER_USER,
          subject: quizLanguage === 'hindi' ? 'आपकी करियरमार्गा क्विज़ रिपोर्ट' : 'Your CareerMarg Quiz Report',
          html: emailHtml,
        };
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'Career report sent to email successfully!' });
      } catch (error) {
        console.error('[EMAIL SENDING] Error sending email:', error);
        res.status(500).json({ message: 'Failed to send email.', error: error.message });
      }
    });

    app.get('/api/colleges', async (req, res) => {
      try {
        const colleges = await College.find({});
        res.status(200).json(colleges);
      } catch (error) {
        console.error('Error fetching colleges from DB:', error);
        res.status(500).json({ message: 'Failed to fetch colleges data.', error: error.message });
      }
    });

    app.get('/api/colleges/:id', async (req, res) => {
      try {
        const collegeId = req.params.id;
        const college = await College.findOne({ id: collegeId });
        if (!college) {
          return res.status(404).json({ message: 'College not found' });
        }
        res.json(college);
      } catch (err) {
        console.error('Error fetching single college:', err);
        res.status(500).json({ message: 'Failed to fetch college details' });
      }
    });

    app.get('/api/v1/scholarships/all', async (req, res) => {
      try {
        const scholarships = await Scholarship.find({});
        res.status(200).json({ scholarships: scholarships });
      } catch (error) {
        console.error('Error fetching scholarships from DB:', error);
        res.status(500).json({ message: 'Failed to fetch scholarships data.', error: error.message });
      }
    });

    app.get('/api/counsellor/history', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const user = await User.findById(userId).select('counsellorHistory');
        if (!user) {
          return res.status(404).json({ message: 'User not found.' });
        }
        res.status(200).json({ history: user.counsellorHistory });
      } catch (error) {
        console.error('[GET /api/counsellor/history] Error:', error);
        res.status(500).json({ message: 'Server error fetching chat history.' });
      }
    });

    app.post('/api/counsellor/history', authenticateToken, async (req, res) => {
      try {
        const userId = req.user.userId;
        const { history } = req.body;
        if (!Array.isArray(history)) {
          return res.status(400).json({ message: 'History must be an array.' });
        }
        await User.findByIdAndUpdate(userId, { counsellorHistory: history });
        res.status(200).json({ message: 'History saved successfully.' });
      } catch (error) {
        console.error('[POST /api/counsellor/history] Error:', error);
        res.status(500).json({ message: 'Server error saving chat history.' });
      }
    });

    // --- UNIFIED ROUTE MOUNTING ---
    console.log("\n--- UNIFIED ROUTE MOUNTING DEBUG ---");
    try {
        app.use('/api/admin/auth', adminAuthRoutes);
        app.use('/api/admin/roles', roleRoutes);
        app.use('/api/admin/content', contentRoutes);
        app.use('/api/admin/jobs', adminJobRoutes);
        app.use('/api/admin/employers', employerRoutes);
        app.use('/api/admin/support', adminSupportRoutes);
        app.use('/api/admin/dashboard', dashboardRoutes);
        app.use('/api/admin/coupons', couponRoutes);
        app.use('/api/admin/applications', adminApplicationRoutes);
        app.use('/api/admin/broadcast', broadcastRoutes);
        app.use('/api/public/employer', publicEmployerRoutes);
        app.use('/api/employer', employerProtectedRoutes);
        app.use('/api/employer/hub', teamHubRoutes);
        app.use('/api/employer/support', supportRoutes);
        app.use('/api/auth/google', googleAuthRoutes);
        app.use('/api/public/jobs', publicJobRoutes);
        app.use('/api/applications', applicationRoutes);
        app.use('/api/notifications', notificationRoutes);
        app.use('/api/banners', bannerRoutes); // *** NEW CODE ADDED HERE ***
        app.use('/api/careers', careerRoutes);
        app.use('/api/skills', authenticateToken, skillsRoutes);
        app.use('/api/psychometric-results', authenticateToken, psychometricRoutes);
        app.use('/api/user', authenticateToken, userRoutes);
        app.use('/api/banners', bannerRoutes);
        app.use('/api/admin/marketing', marketingRoutes);
        app.use('/api/public/marketing', publicMarketingRoutes);
        app.use('/api/public/applications', publicApplicationRoutes);
        app.use('/api/public/onboarding', onboardingRoutes);

        console.log("✅ [DEBUG] All routes mounted successfully.");
    } catch (error) {
        console.error("🔴 [ERROR] Failed to mount routes:", error);
    }
    console.log("--------------------------\n");
    
    app.get('/', (req, res) => {
      res.send('CareerMarg Unified Backend API is running!');
    });

    app.use((err, req, res, next) => {
      console.error('🔥 Unhandled Server Error:', err.stack);
      res.status(500).json({
        message: 'Internal Server Error',
        error: err.message
      });
    });

    // --- MERGED SOCKET.IO LOGIC ---
 // Add this entire block to your main server file
io.on('connection', (socket) => {
    console.log(`[SERVER CHECK] A new user connected via Socket.IO with ID: ${socket.id}`);

    socket.on('authenticate-employer', (token) => {
        console.log(`[SERVER CHECK] Received 'authenticate-employer' event.`);
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const employerId = decoded.employerId;
                
                if (employerId) {
                    const employerRoom = `employer_${employerId}`;
                    socket.join(employerRoom);
                    console.log(`[SERVER CHECK] SUCCESS: Employer socket ${socket.id} successfully joined private room: ${employerRoom}`);
                } else {
                    console.error('[SERVER CHECK] FAILED: Token was decoded but employerId was not found.');
                }
            } catch (error) {
                console.error(`[SERVER CHECK] FAILED: Employer authentication failed. Error: ${error.message}`);
            }
        } else {
            console.error('[SERVER CHECK] FAILED: Authentication event received with no token.');
        }
    });

    socket.on('authenticate', (token) => {
        console.log(`[SERVER CHECK] Received 'authenticate' event for Admin.`);
         if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                if (decoded.adminId && decoded.role && decoded.role.name === 'Super Admin') {
                    socket.join('super-admins');
                    console.log(`[SERVER CHECK] SUCCESS: Super Admin socket ${socket.id} joined 'super-admins' room.`);
                }
            } catch (error) {
                console.error(`[SERVER CHECK] FAILED: Admin authentication failed. Error: ${error.message}`);
            }
        }
    });

    socket.on('joinChannel', (channelId) => {
        socket.join(channelId);
        console.log(`[SERVER CHECK] User ${socket.id} joined channel room: ${channelId}`);
    });

    socket.on('disconnect', () => {
        console.log(`[SERVER CHECK] User disconnected: ${socket.id}`);
    });
});
    
    // --- START SERVER ---
    httpServer.listen(PORT, () => console.log(`✅ Unified server is running on http://localhost:${PORT}`));
}

// Helper function to setup Super Admin
const setupSuperAdmin = async (Role, AdminUser, config) => {
  try {
    let superAdminRole = await Role.findOne({ name: 'Super Admin' });
    if (!superAdminRole) {
      superAdminRole = new Role({ name: 'Super Admin', permissions: {} });
      await superAdminRole.save();
    }
    const superAdminUser = await AdminUser.findOne({ email: config.SUPER_ADMIN_EMAIL });
    if (!superAdminUser) {
      const admin = new AdminUser({ name: 'Super Admin', email: config.SUPER_ADMIN_EMAIL, password: config.SUPER_ADMIN_PASSWORD, role: superAdminRole._id });
      await admin.save();
    }
    console.log('Super Admin setup finished.');
  } catch (error) {
    console.error("Error during Super Admin setup:", error);
  }
};

// Start the entire application
startUnifiedServer();


