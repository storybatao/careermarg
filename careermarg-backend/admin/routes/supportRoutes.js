import express from 'express';
import { protectEmployer } from './employerAuthMiddleware.js';
import SupportTicket from '../models/SupportTicket.js';
import SupportMessage from '../models/SupportMessage.js';

const router = express.Router();

// All routes in this file are protected and for employers
router.use(protectEmployer);

/**
 * @route   POST /api/employer/support/tickets
 * @desc    Create a new support ticket
 * @access  Private (Employer)
 */
router.post('/tickets', async (req, res) => {
    try {
        const { subject, message, category } = req.body;
        const employerId = req.employer._id;

        if (!subject || !message || !category) {
            return res.status(400).json({ message: 'Subject, message, and category are required.' });
        }

        // Create the main ticket
        const newTicket = new SupportTicket({
            employerId,
            subject,
            category,
        });
        await newTicket.save();

        // Create the initial message for the ticket
        const firstMessage = new SupportMessage({
            ticketId: newTicket._id,
            sender: 'Employer',
            senderId: employerId,
            content: message,
        });
        await firstMessage.save();

        // ** NEW CODE ADDED HERE **
        // Emit a real-time notification to all Super Admins
        if (req.io) {
            req.io.to('super-admins').emit('newNotification', {
                type: 'newSupportTicket',
                title: 'New Support Ticket Created',
                message: `New ticket "${newTicket.subject}" received from ${req.employer.companyName}.`,
                ticketId: newTicket._id,
                employerId: req.employer._id,
            });
            console.log(`[Socket.io] Emitted 'newNotification' to 'super-admins' for new ticket: ${newTicket._id}`);
        }
        // ** END OF NEW CODE **

        res.status(201).json(newTicket);
    } catch (error) {
        console.error('Error creating support ticket:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/employer/support/tickets
 * @desc    Get all support tickets for the logged-in employer
 * @access  Private (Employer)
 */
router.get('/tickets', async (req, res) => {
    try {
        const tickets = await SupportTicket.find({ employerId: req.employer._id })
            .sort({ lastMessageAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        console.error('Error fetching support tickets:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/employer/support/tickets/:ticketId
 * @desc    Get a single support ticket and its messages
 * @access  Private (Employer)
 */
router.get('/tickets/:ticketId', async (req, res) => {
    try {
        const { ticketId } = req.params;
        const ticket = await SupportTicket.findOne({ _id: ticketId, employerId: req.employer._id });

        if (!ticket) {
            return res.status(404).json({ message: 'Support ticket not found.' });
        }

        const messages = await SupportMessage.find({ ticketId }).sort({ createdAt: 'asc' });

        res.status(200).json({ ticket, messages });
    } catch (error) {
        console.error('Error fetching ticket details:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/employer/support/tickets/:ticketId/messages
 * @desc    Add a new message to an existing support ticket
 * @access  Private (Employer)
 */
router.post('/tickets/:ticketId/messages', async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { message } = req.body;
        const employerId = req.employer._id;

        if (!message) {
            return res.status(400).json({ message: 'Message content is required.' });
        }

        const ticket = await SupportTicket.findOne({ _id: ticketId, employerId: employerId });
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found or you are not authorized to post here.' });
        }

        const newMessage = new SupportMessage({
            ticketId: ticketId,
            sender: 'Employer',
            senderId: employerId,
            content: message,
        });
        await newMessage.save();

        // Update the last message timestamp on the ticket for sorting
        ticket.lastMessageAt = new Date();
        ticket.status = 'Open'; // Re-open ticket if employer replies
        await ticket.save();

        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Error posting support message:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;