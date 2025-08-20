import express from 'express';
import mongoose from 'mongoose';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../permissionMiddleware.js';
import Career from '../models/Career.js';

const router = express.Router();

// Helper function to generate a URL-friendly slug from a string
const generateSlug = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-');        // Replace multiple - with single -
};


// @desc    Get all careers for the admin panel
// @route   GET /api/admin/content/careers
// @access  Private (Requires 'careers.view' permission)
router.get('/careers', protect, authorize('careers', 'view'), async (req, res) => {
    try {
        const careers = await Career.find({}).sort({ updatedAt: -1 });
        res.status(200).json(careers);
    } catch (error) {
        console.error("Error in GET /api/admin/content/careers:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Create a new career
// @route   POST /api/admin/content/careers
// @access  Private (Requires 'careers.create' permission)
router.post('/careers', protect, authorize('careers', 'create'), async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: 'Career name is required to generate an ID.' });
        }

        const id = generateSlug(name);

        const existingCareer = await Career.findOne({ id });
        if (existingCareer) {
            return res.status(400).json({ message: 'A career with this name already exists.' });
        }
        
        const newCareer = new Career({
            ...req.body,
            id
        });

        const createdCareer = await newCareer.save();

        if (req.io) {
            req.io.to('super-admins').emit('contentUpdated', { action: 'create', data: createdCareer });
        }

        res.status(201).json(createdCareer);
    } catch (error)
    {
        console.error("Error in POST /api/admin/content/careers:", error);
        res.status(400).json({ message: 'Error creating career', error: error.message });
    }
});

// @desc    Toggle the isPublished status of a career
// @route   PATCH /api/admin/content/careers/:id/toggle-status
// @access  Private (Requires 'careers.edit' permission)
router.patch('/careers/:id/toggle-status', protect, authorize('careers', 'edit'), async (req, res) => {
    try {
        const career = await Career.findById(req.params.id);

        if (!career) {
            return res.status(404).json({ message: 'Career not found.' });
        }

        career.isPublished = !career.isPublished;
        const updatedCareer = await career.save();

        if (req.io) {
            req.io.to('super-admins').emit('contentUpdated', { action: 'update', data: updatedCareer });
        }

        res.status(200).json(updatedCareer);
    } catch (error) {
        console.error("Error toggling career status:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// @desc    Update a career
// @route   PUT /api/admin/content/careers/:id
// @access  Private (Requires 'careers.edit' permission)
router.put('/careers/:id', protect, authorize('careers', 'edit'), async (req, res) => {
    try {
        const career = await Career.findById(req.params.id);
        if (!career) {
            return res.status(404).json({ message: 'Career not found.' });
        }

        // Update all fields from the request body
        Object.assign(career, req.body);

        const updatedCareer = await career.save();

        if (req.io) {
            req.io.to('super-admins').emit('contentUpdated', { action: 'update', data: updatedCareer });
        }
        
        res.status(200).json(updatedCareer);
    } catch (error) {
        console.error("Error updating career:", error);
        res.status(400).json({ message: 'Error updating career', error: error.message });
    }
});

// @desc    Delete a career
// @route   DELETE /api/admin/content/careers/:id
// @access  Private (Requires 'careers.delete' permission)
router.delete('/careers/:id', protect, authorize('careers', 'delete'), async (req, res) => {
    try {
        const career = await Career.findByIdAndDelete(req.params.id);

        if (!career) {
            return res.status(404).json({ message: 'Career not found.' });
        }

        if (req.io) {
            req.io.to('super-admins').emit('contentUpdated', { action: 'delete', data: { _id: req.params.id } });
        }

        res.status(200).json({ message: 'Career deleted successfully.' });
    } catch (error) {
        console.error("Error deleting career:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

export default router;