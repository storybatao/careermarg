import express from 'express';
import Career from '../models/Career.js';

const router = express.Router();

/**
 * @route   GET /api/careers
 * @desc    Get all PUBLISHED careers for the public website
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        // *** YAHAN FIX HAI: Ab sirf isPublished: true wale careers hi fetch honge ***
        const careers = await Career.find({ isPublished: true }).sort({ name: 1 });
        res.status(200).json(careers);
    } catch (error) {
        console.error('Error fetching public careers:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   GET /api/careers/:id
 * @desc    Get a single PUBLISHED career by its slug/id
 * @access  Public
 */
router.get('/:id', async (req, res) => {
    try {
        // *** YAHAN BHI FIX HAI: Sunishchit karein ki public sirf published career hi dekh paaye ***
        const career = await Career.findOne({ id: req.params.id, isPublished: true });
        
        if (!career) {
            return res.status(404).json({ message: 'Career not found or is not currently published.' });
        }
        res.status(200).json(career);
    } catch (error) {
        console.error('Error fetching single public career:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;