import express from 'express';
import Banner from '../models/Banner.js';
import { protect, isSuperAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// --- ADMIN ROUTES (for managing banners) ---

// All admin routes will be prefixed with /api/admin/banners
const adminRouter = express.Router();
adminRouter.use(protect, isSuperAdmin); // Secure all admin routes

// GET all banners for the admin list
adminRouter.get('/', async (req, res) => {
    try {
        const banners = await Banner.find({}).sort({ createdAt: -1 });
        res.status(200).json(banners);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching banners.' });
    }
});

// POST a new banner
adminRouter.post('/', async (req, res) => {
    try {
        const { title, subtitle, imageUrl, ctaLink, displayLocation, isActive, startDate, endDate } = req.body;
        const newBanner = new Banner({
            title,
            subtitle,
            imageUrl,
            ctaLink,
            displayLocation,
            isActive,
            startDate,
            endDate,
            createdBy: req.admin._id,
        });
        const savedBanner = await newBanner.save();
        res.status(201).json(savedBanner);
    } catch (error) {
        res.status(400).json({ message: 'Error creating banner.', error: error.message });
    }
});

// PUT (update) a banner by ID
adminRouter.put('/:id', async (req, res) => {
    try {
        const updatedBanner = await Banner.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updatedBanner) {
            return res.status(404).json({ message: 'Banner not found.' });
        }
        res.status(200).json(updatedBanner);
    } catch (error) {
        res.status(400).json({ message: 'Error updating banner.', error: error.message });
    }
});

// DELETE a banner by ID
adminRouter.delete('/:id', async (req, res) => {
    try {
        const deletedBanner = await Banner.findByIdAndDelete(req.params.id);
        if (!deletedBanner) {
            return res.status(404).json({ message: 'Banner not found.' });
        }
        res.status(200).json({ message: 'Banner deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error deleting banner.' });
    }
});


// --- PUBLIC ROUTE (for displaying banners on the frontend) ---

// All public routes will be prefixed with /api/public/banners
const publicRouter = express.Router();

// GET active banners for a specific location
publicRouter.get('/', async (req, res) => {
    try {
        const { location } = req.query;
        if (!location) {
            return res.status(400).json({ message: 'Display location is required.' });
        }

        const now = new Date();
        const banners = await Banner.find({
            isActive: true,
            displayLocation: location,
            // Only fetch banners that are currently scheduled to be active
            $and: [
                { $or: [{ startDate: { $exists: false } }, { startDate: null }, { startDate: { $lte: now } }] },
                { $or: [{ endDate: { $exists: false } }, { endDate: null }, { endDate: { $gte: now } }] }
            ]
        }).sort({ createdAt: -1 });

        // In a future step, we can add logic here to increment the 'impressions' count.

        res.status(200).json(banners);
    } catch (error) {
        res.status(500).json({ message: 'Server Error fetching active banners.' });
    }
});


// Mount the sub-routers
router.use('/admin', adminRouter);
router.use('/public', publicRouter);

export default router;