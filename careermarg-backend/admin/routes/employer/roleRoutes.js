import express from 'express';
import EmployerRole from '../../models/EmployerRole.js';
import EmployerTeamMember from '../../models/EmployerTeamMember.js';

const router = express.Router();

// GET all roles for an employer
router.get('/', async (req, res) => {
    try {
        const roles = await EmployerRole.find({ employerId: req.employer._id });
        res.status(200).json(roles);
    } catch (error) {
        console.error('Error fetching employer roles:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST a new role for an employer
router.post('/', async (req, res) => {
    try {
        const { name, permissions } = req.body;
        const role = new EmployerRole({
            employerId: req.employer._id,
            name,
            permissions
        });
        await role.save();
        res.status(201).json(role);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A role with this name already exists.' });
        }
        console.error('Error creating employer role:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// PUT to update a role
router.put('/:roleId', async (req, res) => {
    try {
        const { name, permissions } = req.body;
        const updatedRole = await EmployerRole.findOneAndUpdate(
            { _id: req.params.roleId, employerId: req.employer._id },
            { name, permissions },
            { new: true, runValidators: true }
        );

        if (!updatedRole) {
            return res.status(404).json({ message: 'Role not found.' });
        }
        res.status(200).json(updatedRole);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// DELETE a role
router.delete('/:roleId', async (req, res) => {
    try {
        const { roleId } = req.params;
        
        const memberWithRole = await EmployerTeamMember.findOne({ role: roleId });
        if (memberWithRole) {
            return res.status(400).json({ message: 'Cannot delete role. It is currently assigned to one or more team members.' });
        }

        const deletedRole = await EmployerRole.findOneAndDelete({ _id: roleId, employerId: req.employer._id });
        if (!deletedRole) {
            return res.status(404).json({ message: 'Role not found.' });
        }
        res.status(200).json({ message: 'Role deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;