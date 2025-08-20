import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../permissionMiddleware.js';
import Payment from '../models/Payment.js';
import Employer from '../models/Employer.js';

const router = express.Router();

// This entire router will be protected and for admins only
router.use(protect, authorize('dashboard', 'view'));

/**
 * @route   GET /api/admin/dashboard/financials
 * @desc    Get key financial metrics for the admin dashboard
 * @access  Private (Admin with dashboard view permission)
 */
router.get('/financials', async (req, res) => {
    try {
        // --- Calculate Monthly Recurring Revenue (MRR) ---
        // This is a simplified MRR: total revenue from the last 30 days.
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const mrrData = await Payment.aggregate([
            { $match: { createdAt: { $gte: thirtyDaysAgo } } },
            { $group: { _id: null, total: { $sum: '$amount' } } }
        ]);
        const mrr = mrrData.length > 0 ? mrrData[0].total / 100 : 0; // Convert from paise to rupees

        // --- Calculate New Premium Subscriptions (This Month) ---
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const newSubsCount = await Payment.countDocuments({
            createdAt: { $gte: startOfMonth }
        });

        // --- Calculate Total Pending Employers ---
        const pendingApprovals = await Employer.countDocuments({ status: 'Pending' });

        res.status(200).json({
            mrr: mrr.toLocaleString('en-IN'), // Format for Indian currency style
            newSubsCount,
            pendingApprovals
        });

    } catch (error) {
        console.error('Error fetching financial metrics:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;