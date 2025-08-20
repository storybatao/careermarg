import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import Coupon from '../models/Coupon.js';

const router = express.Router();

// All routes in this file are protected and for admins only
router.use(protect);

/**
 * @route   POST /api/admin/coupons
 * @desc    Create a new coupon
 * @access  Private (Admin)
 */
router.post('/', async (req, res) => {
    try {
        const { code, discountPercentage, expiryDate, usageLimit } = req.body;

        const newCoupon = new Coupon({
            code,
            discountPercentage,
            expiryDate,
            usageLimit,
        });

        const savedCoupon = await newCoupon.save();
        res.status(201).json(savedCoupon);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: `Coupon code '${error.keyValue.code}' already exists.` });
        }
        res.status(400).json({ message: 'Error creating coupon.', error: error.message });
    }
});

/**
 * @route   GET /api/admin/coupons
 * @desc    Get all coupons
 * @access  Private (Admin)
 */
router.get('/', async (req, res) => {
    try {
        const coupons = await Coupon.find({}).sort({ createdAt: -1 });
        res.status(200).json(coupons);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

/**
 * @route   PUT /api/admin/coupons/:id
 * @desc    Update a coupon
 * @access  Private (Admin)
 */
router.put('/:id', async (req, res) => {
    try {
        const { discountPercentage, expiryDate, usageLimit, isActive } = req.body;

        const updatedCoupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            { discountPercentage, expiryDate, usageLimit, isActive },
            { new: true, runValidators: true }
        );

        if (!updatedCoupon) {
            return res.status(404).json({ message: 'Coupon not found.' });
        }
        res.status(200).json(updatedCoupon);
    } catch (error) {
        res.status(400).json({ message: 'Error updating coupon.', error: error.message });
    }
});

/**
 * @route   DELETE /api/admin/coupons/:id
 * @desc    Delete a coupon
 * @access  Private (Admin)
 */
router.delete('/:id', async (req, res) => {
    try {
        const deletedCoupon = await Coupon.findByIdAndDelete(req.params.id);

        if (!deletedCoupon) {
            return res.status(404).json({ message: 'Coupon not found.' });
        }
        res.status(200).json({ message: 'Coupon deleted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;