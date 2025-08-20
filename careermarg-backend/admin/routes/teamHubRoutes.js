import express from 'express';
import jwt from 'jsonwebtoken';
import { protectEmployer } from './employerAuthMiddleware.js';
import EmployerChannel from '../models/EmployerChannel.js';
import EmployerMessage from '../models/EmployerMessage.js';
import EmployerTask from '../models/EmployerTask.js';
import Job from '../models/Job.js';
import EmployerTeamMember from '../models/EmployerTeamMember.js';
import EmployerRole from '../models/EmployerRole.js'; // *** NEW CODE ADDED HERE ***

const router = express.Router();

// All routes in this file are protected and for employers
router.use(protectEmployer);

// --- CHANNEL ROUTES ---

/**
 * @route   POST /api/employer/hub/channels
 * @desc    Create a new channel for a job (internal use, called after job creation)
 * @access  Private (Employer)
 */
router.post('/channels', async (req, res) => {
    try {
        const { jobId, channelName, teamMemberIds } = req.body;
        const employerId = req.employer._id;

        const job = await Job.findOne({ _id: jobId, employer: employerId });
        if (!job) {
            return res.status(404).json({ message: 'Job not found or you are not the owner.' });
        }

        const newChannel = new EmployerChannel({
            name: channelName,
            jobId: jobId,
            employerId: employerId,
            members: teamMemberIds,
        });

        await newChannel.save();
        res.status(201).json(newChannel);
    } catch (error) {
        console.error('Error creating channel:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/employer/hub/channels
 * @desc    Get all channels for the employer's team
 * @access  Private (Employer)
 */
router.get('/channels', async (req, res) => {
    try {
        const channels = await EmployerChannel.find({ employerId: req.employer._id })
            .sort({ createdAt: -1 });
        res.status(200).json(channels);
    } catch (error) {
        console.error('Error fetching channels:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// --- MESSAGE ROUTES ---

/**
 * @route   GET /api/employer/hub/channels/:channelId/messages
 * @desc    Get all messages for a specific channel
 * @access  Private (Employer)
 */
router.get('/channels/:channelId/messages', async (req, res) => {
    try {
        const { channelId } = req.params;
        const messages = await EmployerMessage.find({ channelId })
            .populate('senderId', 'name email') // Populate sender's name and email
            .sort({ createdAt: 'asc' });
        res.status(200).json(messages);
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/employer/hub/channels/:channelId/messages
 * @desc    Post a new message to a channel
 * @access  Private (Employer)
 */
router.post('/channels/:channelId/messages', async (req, res) => {
    try {
        const { channelId } = req.params;
        const { content, mentions } = req.body;
        
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        let senderId;
        if (decoded.teamMemberId) {
            senderId = decoded.teamMemberId;
        } else {
            const ownerRole = await EmployerRole.findOne({ employerId: decoded.employerId, name: 'Owner' }); // *** NEW CODE ADDED HERE ***
            if (ownerRole) { // *** NEW CODE ADDED HERE ***
                const ownerAsMember = await EmployerTeamMember.findOne({ employerId: decoded.employerId, role: ownerRole._id });
                if (ownerAsMember) { // *** NEW CODE ADDED HERE ***
                    senderId = ownerAsMember._id;
                } // *** NEW CODE ADDED HERE ***
            } // *** NEW CODE ADDED HERE ***
        }

        if (!senderId) {
             return res.status(401).json({ message: 'Not authorized. Could not identify the sender.' });
        }

        const newMessage = new EmployerMessage({
            channelId,
            senderId,
            content,
            mentions: mentions || [],
        });

        await newMessage.save();
        
        const populatedMessage = await EmployerMessage.findById(newMessage._id).populate('senderId', 'name email');

        // *** NEW CODE ADDED HERE: Broadcast the new message to the channel room ***
        if (req.io) {
            req.io.to(channelId).emit('newMessage', populatedMessage);
            console.log(`Emitted 'newMessage' to room: ${channelId}`);
        }
        // *** END OF NEW CODE ***

        res.status(201).json(populatedMessage);
    } catch (error) {
        console.error('Error posting message:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});


// --- TASK & ACTIVITY WIDGET ROUTES ---

/**
 * @route   GET /api/employer/hub/tasks
 * @desc    Get all tasks assigned to the logged-in team member
 * @access  Private (Employer)
 */
router.get('/tasks', async (req, res) => {
    try {
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const assignedToId = decoded.teamMemberId;

         if (!assignedToId) {
             // Owners don't have tasks assigned this way, return empty for them
             return res.status(200).json([]);
        }
        const tasks = await EmployerTask.find({ assignedTo: assignedToId, isCompleted: false })
            .sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/employer/hub/activity
 * @desc    Get recent activity for the dashboard widget
 * @access  Private (Employer)
 */
router.get('/activity', async (req, res) => {
    try {
        // Fetch the 10 most recent messages from channels the user is a member of.
        // This is a simplified logic. A more complex query would be needed in a full implementation.
        const recentMessages = await EmployerMessage.find({})
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('senderId', 'name')
            .populate('channelId', 'name');

        res.status(200).json(recentMessages);
    } catch (error) {
        console.error('Error fetching activity:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});


export default router;