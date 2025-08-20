import express from 'express';
import EmployerRole from '../../models/EmployerRole.js';
import EmployerTeamMember from '../../models/EmployerTeamMember.js';
import sendEmail from '../../utils/emailService.js';

const router = express.Router();

// --- Helper functions for email formatting ---
const getEmailWrapper = (subject, content) => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        body { font-family: 'Arial', sans-serif; background-color: #f4f4f4; }
        .email-container { max-width: 600px; margin: 20px auto; background-color: #ffffff; padding: 20px; border-radius: 8px; }
        .header { background-color: #3b82f6; color: #ffffff; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { padding: 20px; line-height: 1.6; color: #333333; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #888888; }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header"><h2>CareerMarg</h2></div>
        <div class="content">${content}</div>
        <div class="footer"><p>This email was sent by the CareerMarg platform.</p></div>
    </div>
</body>
</html>
    `;
};
// --- End of Helper functions ---

// GET all team members for an employer
router.get('/', async (req, res) => {
    try {
        const teamMembers = await EmployerTeamMember.find({ employerId: req.employer._id }).populate('role', 'name');
        res.status(200).json(teamMembers);
    } catch (error) {
        console.error('Error fetching employer team members:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST to invite a new team member
router.post('/invite', async (req, res) => {
    try {
        const { name, roleId } = req.body;
        const email = req.body.email.trim().toLowerCase();
        const password = req.body.password.trim();
        const employerId = req.employer._id;

        if (!name || !email || !password || !roleId) {
            return res.status(400).json({ message: 'Name, email, password, and role are required fields.' });
        }

        const userExists = await EmployerTeamMember.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'A user with this email already exists in your team.' });
        }

        const role = await EmployerRole.findById(roleId);
        if (!role) {
            return res.status(404).json({ message: 'Role not found.' });
        }

        const newMember = new EmployerTeamMember({
            employerId,
            name,
            email,
            password: password,
            role: roleId
        });

        await newMember.save(); 

        const createdMember = await EmployerTeamMember.findById(newMember._id).populate('role', 'name');

        const loginUrl = 'http://localhost:5173/team-login';
        const subject = `You have been invited to join the team at ${req.employer.companyName}`;
        const content = `<p>Dear ${createdMember.name},</p><p>You have been invited to join the team on the CareerMarg platform.</p><p>Login with email: ${createdMember.email} and temporary password: ${password}</p><a href="${loginUrl}">Click here to login</a>`;
        const htmlBody = getEmailWrapper(subject, content);
        await sendEmail(createdMember.email, subject, htmlBody);

        res.status(201).json(createdMember);
        
    } catch (error) {
        console.error('Error inviting team member:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT to edit a team member (e.g., change their role)
router.put('/:memberId', async (req, res) => {
    try {
        const { memberId } = req.params;
        const { roleId } = req.body;
        const employerId = req.employer._id;

        const member = await EmployerTeamMember.findOne({ _id: memberId, employerId });
        if (!member) {
            return res.status(404).json({ message: 'Team member not found or not in your team.' });
        }
        
        member.role = roleId;
        await member.save();

        const updatedMember = await EmployerTeamMember.findById(member._id).populate('role', 'name');
        res.status(200).json(updatedMember);

    } catch (error) {
        console.error('Error updating team member:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// DELETE a team member
router.delete('/:memberId', async (req, res) => {
    try {
        const { memberId } = req.params;
        const employerId = req.employer._id;

        const result = await EmployerTeamMember.findOneAndDelete({ _id: memberId, employerId });
        if (!result) {
            return res.status(404).json({ message: 'Team member not found or not in your team.' });
        }
        
        res.status(200).json({ message: 'Team member deleted successfully.' });

    } catch (error) {
        console.error('Error deleting team member:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;