import express from 'express';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js';
import Role from '../models/Role.js';
import AdminUser from '../models/AdminUser.js';

const router = express.Router();

// @desc    Get all roles
// @route   GET /api/admin/roles
// @access  Private/SuperAdmin
router.get('/', protect, isSuperAdmin, async (req, res) => {
    try {
        const roles = await Role.find({});
        res.status(200).json(roles);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Create a new role
// @route   POST /api/admin/roles
// @access  Private/SuperAdmin
router.post('/', protect, isSuperAdmin, async (req, res) => {
    try {
        const { name, permissions } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Role name is required' });
        }

        const roleExists = await Role.findOne({ name });
        if (roleExists) {
            return res.status(400).json({ message: 'Role already exists' });
        }

        const role = new Role({
            name,
            permissions
        });

        const createdRole = await role.save();
        res.status(201).json(createdRole);

    } catch (error) {
        console.error(error)
        res.status(500).json({ message: 'Server Error' });
    }
});


/**
 * @route   PUT /api/admin/roles/:roleId
 * @desc    Update a role
 * @access  Private/SuperAdmin
 */
router.put('/:roleId', protect, isSuperAdmin, async (req, res) => {
    try {
        const { name, permissions } = req.body;
        const { roleId } = req.params;

        const role = await Role.findById(roleId);
        if (!role) {
            return res.status(404).json({ message: 'Role not found.' });
        }

        // Prevent renaming of the core "Super Admin" role
        if (role.name === 'Super Admin' && name !== 'Super Admin') {
            return res.status(400).json({ message: 'The Super Admin role cannot be renamed.' });
        }

        // Check if another role with the new name already exists
        if (name) {
            const roleExists = await Role.findOne({ name });
            if (roleExists && roleExists._id.toString() !== roleId) {
                return res.status(400).json({ message: 'Another role with this name already exists.' });
            }
        }

        role.name = name || role.name;
        role.permissions = permissions || role.permissions;

        const updatedRole = await role.save();
        res.status(200).json(updatedRole);
    } catch (error) {
        console.error('Error updating role:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   DELETE /api/admin/roles/:roleId
 * @desc    Delete a role
 * @access  Private/SuperAdmin
 */
router.delete('/:roleId', protect, isSuperAdmin, async (req, res) => {
    try {
        const { roleId } = req.params;

        // Prevent deletion of the core "Super Admin" role
        const roleToDelete = await Role.findById(roleId);
        if (roleToDelete && roleToDelete.name === 'Super Admin') {
            return res.status(400).json({ message: 'The Super Admin role cannot be deleted.' });
        }

        // Check if any admin user is currently assigned this role
        const userWithRole = await AdminUser.findOne({ role: roleId });
        if (userWithRole) {
            return res.status(400).json({ message: 'Cannot delete role. It is currently assigned to one or more team members.' });
        }

        const deletedRole = await Role.findByIdAndDelete(roleId);
        if (!deletedRole) {
            return res.status(404).json({ message: 'Role not found.' });
        }

        res.status(200).json({ message: 'Role deleted successfully.' });

    } catch (error) {
        console.error('Error deleting role:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Get all team members
// @route   GET /api/admin/team
// @access  Private/SuperAdmin
router.get('/team', protect, isSuperAdmin, async (req, res) => {
    try {
        const teamMembers = await AdminUser.find({}).populate('role', 'name');
        res.status(200).json(teamMembers);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

// @desc    Invite a new team member
// @route   POST /api/admin/team/invite
// @access  Private/SuperAdmin
router.post('/team/invite', protect, isSuperAdmin, async (req, res) => {
    try {
        const { name, email, password, roleId } = req.body;

        if (!name || !email || !password || !roleId) {
            return res.status(400).json({ message: 'Name, email, password, and role are required.' });
        }

        const userExists = await AdminUser.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'A user with this email already exists.' });
        }

        const role = await Role.findById(roleId);
        if (!role) {
            return res.status(404).json({ message: 'Role not found.' });
        }

        const newUser = new AdminUser({
            name,
            email,
            password, // The pre-save hook in the model will hash this
            role: roleId,
        });

        await newUser.save();
        
        const createdUser = await AdminUser.findById(newUser._id).populate('role', 'name');

        res.status(201).json(createdUser);

    } catch (error) {
        console.error('Error inviting team member:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// *** NEW CODE ADDED HERE ***
/**
 * @route   DELETE /api/admin/roles/team/:memberId
 * @desc    Delete a team member
 * @access  Private/SuperAdmin
 */
router.delete('/team/:memberId', protect, isSuperAdmin, async (req, res) => {
    try {
        const { memberId } = req.params;
        

        // Prevent a user from deleting their own account
        if (req.admin._id.toString() === memberId) {
            return res.status(400).json({ message: 'You cannot delete your own account.' });
        }

        const memberToDelete = await AdminUser.findById(memberId).populate('role');
        if (!memberToDelete) {
            return res.status(404).json({ message: 'Team member not found.' });
        }

        // Prevent deletion of the original Super Admin user
        if (memberToDelete.role.name === 'Super Admin') {
            return res.status(400).json({ message: 'The main Super Admin account cannot be deleted.' });
        }
        
        await AdminUser.findByIdAndDelete(memberId);

        res.status(200).json({ message: 'Team member deleted successfully.' });

    } catch (error) {
        console.error('Error deleting team member:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});
// *** END OF NEW CODE ***

export default router;