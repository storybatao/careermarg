import express from 'express';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js';
import SupportTicket from '../models/SupportTicket.js';
import SupportMessage from '../models/SupportMessage.js';
import Employer from '../models/Employer.js';

const router = express.Router();

router.use(protect, isSuperAdmin);

/**
 * @route   GET /api/admin/support/tickets
 * @desc    Get all support tickets from all employers
 * @access  Private (Admin)
 */
router.get('/tickets', async (req, res) => {
    try {
        const tickets = await SupportTicket.find({})
            .populate('employerId', 'companyName email')
            .sort({ status: 1, lastMessageAt: -1 });
        res.status(200).json(tickets);
    } catch (error) {
        console.error('Admin: Error fetching support tickets:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/admin/support/tickets/:ticketId
 * @desc    Get a single support ticket and its messages for an admin
 * @access  Private (Admin)
 */
router.get('/tickets/:ticketId', async (req, res) => {
    try {
        const { ticketId } = req.params;
        const ticket = await SupportTicket.findById(ticketId).populate('employerId', 'companyName');

        if (!ticket) {
            return res.status(404).json({ message: 'Support ticket not found.' });
        }

        const messages = await SupportMessage.find({ ticketId }).sort({ createdAt: 'asc' });

        res.status(200).json({ ticket, messages });
    } catch (error) {
        console.error('Admin: Error fetching ticket details:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   POST /api/admin/support/tickets/:ticketId/messages
 * @desc    Admin adds a new message to a support ticket
 * @access  Private (Admin)
 */
router.post('/tickets/:ticketId/messages', async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { message } = req.body;
        const adminId = req.admin._id;

        if (!message) {
            return res.status(400).json({ message: 'Message content is required.' });
        }

        const ticket = await SupportTicket.findById(ticketId);
        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found.' });
        }

        const newMessage = new SupportMessage({
            ticketId: ticketId,
            sender: 'Admin',
            senderId: adminId,
            content: message,
        });
        await newMessage.save();

        // Update the last message timestamp and set status to In Progress
        ticket.lastMessageAt = new Date();
        ticket.status = 'In Progress';
        await ticket.save();
        
        // ** NEW CODE ADDED HERE **
        // Emit a real-time notification to the specific employer
        if (req.io) {
            // The employer's room is their ID prefixed with 'employer_'
            const employerRoom = `employer_${ticket.employerId}`;
            req.io.to(employerRoom).emit('newNotification', {
                type: 'newSupportMessage',
                title: 'New Support Message',
                message: `Admin has replied to your ticket "${ticket.subject}".`,
                ticketId: ticket._id,
                adminId: req.admin._id,
            });
            console.log(`[Socket.io] Emitted 'newNotification' to room: ${employerRoom} for ticket: ${ticket._id}`);
        }
        // ** END OF NEW CODE **

        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Admin: Error posting support message:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   PUT /api/admin/support/tickets/:ticketId/status
 * @desc    Admin updates the status of a support ticket
 * @access  Private (Admin)
 */
router.put('/tickets/:ticketId/status', async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { status } = req.body;

        if (!status || !['Open', 'In Progress', 'Closed'].includes(status)) {
            return res.status(400).json({ message: 'A valid status is required.' });
        }

        const ticket = await SupportTicket.findByIdAndUpdate(
            ticketId,
            { status: status },
            { new: true }
        ).populate('employerId', 'companyName email');

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found.' });
        }

        res.status(200).json(ticket);
    } catch (error) {
        console.error('Admin: Error updating ticket status:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;