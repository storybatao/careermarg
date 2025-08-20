// File: careermarg-backend/admin/routes/billingRoutes.js
import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import config from '../config/config.js';
import Employer from '../models/Employer.js';
import Payment from '../models/Payment.js';
import Coupon from '../models/Coupon.js'; // *** NEW CODE ADDED HERE ***
import { generateInvoicePdfStream } from '../utils/invoiceGenerator.js';

const router = express.Router();

const razorpay = new Razorpay({
    key_id: config.RAZORPAY_KEY_ID,
    key_secret: config.RAZORPAY_KEY_SECRET,
});

// GET route for fetching the current plan and benefits
router.get('/plan', async (req, res) => {
    try {
        const currentPlan = {
            id: req.employer.plan || 'free',
            name: req.employer.plan === 'premium' ? 'Premium Plan' : 'Free Plan',
            price: req.employer.plan === 'premium' ? '₹1,500/month' : '₹0',
            features: [
                'Unlimited Job Postings',
                'Proactive Candidate Search',
                'Advanced Analytics',
                'Talent Pool Access',
            ],
            current: true,
        };
        res.status(200).json(currentPlan);
    } catch (error) {
        console.error('Error fetching billing plan:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// GET route for fetching payment history
router.get('/history', async (req, res) => {
    try {
        const payments = await Payment.find({ employerId: req.employer._id }).sort({ createdAt: -1 });
        const paymentHistory = payments.map(p => ({
            id: p.razorpay_payment_id,
            date: p.createdAt.toISOString().split('T')[0],
            amount: `₹${(p.amount / 100).toLocaleString('en-IN')}`,
            status: p.status
        }));
        res.status(200).json(paymentHistory);
    } catch (error) {
        console.error('Error fetching payment history:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// Route to generate and download an invoice
router.get('/invoice/:paymentId', async (req, res) => {
    try {
        const { paymentId } = req.params;
        const employerId = req.employer._id;

        const payment = await Payment.findOne({ razorpay_payment_id: paymentId, employerId: employerId });
        if (!payment) {
            return res.status(404).json({ message: 'Invoice not found or you are not authorized to view it.' });
        }
        
        await generateInvoicePdfStream(paymentId, res);

    } catch (error) {
        console.error('Error generating invoice:', error);
        if (!res.headersSent) {
            res.status(500).json({ message: 'Failed to generate invoice.' });
        }
    }
});


// POST route for creating a Razorpay order
router.post('/create-order', async (req, res) => {
    try {
        const { couponCode } = req.body; // *** NEW CODE ADDED HERE ***
        let finalAmount = 150000; // Default amount in paise (₹1,500)
        let appliedCoupon = null;

        // *** NEW CODE ADDED HERE: Coupon Validation Logic ***
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });

            if (!coupon) {
                return res.status(404).json({ message: 'Coupon not found.' });
            }
            if (!coupon.isActive) {
                return res.status(400).json({ message: 'This coupon is no longer active.' });
            }
            if (new Date(coupon.expiryDate) < new Date()) {
                return res.status(400).json({ message: 'This coupon has expired.' });
            }
            if (coupon.timesUsed >= coupon.usageLimit) {
                return res.status(400).json({ message: 'This coupon has reached its usage limit.' });
            }

            const discount = (finalAmount * coupon.discountPercentage) / 100;
            finalAmount = Math.round(finalAmount - discount);
            appliedCoupon = coupon.code;
        }

        const options = { 
            amount: finalAmount, 
            currency: 'INR', 
            receipt: `receipt_order_${Date.now()}`, 
            payment_capture: 1,
            notes: {
                coupon_code: appliedCoupon // Pass coupon code to Razorpay
            }
        };
        // *** END OF NEW CODE ***

        const order = await razorpay.orders.create(options);
        res.status(200).json({ key: config.RAZORPAY_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency });
    } catch (error) {
        console.error('Error creating Razorpay order:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

// POST route for handling the payment success and verification
router.post('/verify-payment', async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        const employerId = req.employer._id;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) return res.status(400).json({ message: 'Missing payment verification details.' });
        const generatedSignature = crypto.createHmac('sha256', config.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
        
        if (generatedSignature === razorpay_signature) {
            // *** NEW CODE ADDED HERE: Increment Coupon Usage ***
            const orderDetails = await razorpay.orders.fetch(razorpay_order_id);
            if (orderDetails.notes && orderDetails.notes.coupon_code) {
                await Coupon.updateOne(
                    { code: orderDetails.notes.coupon_code },
                    { $inc: { timesUsed: 1 } }
                );
            }
            // *** END OF NEW CODE ***

            const employer = await Employer.findByIdAndUpdate(employerId, { plan: 'premium' }, { new: true }).select('-password');
            const paymentDetails = await razorpay.payments.fetch(razorpay_payment_id);
            await new Payment({ employerId: employerId, razorpay_payment_id: razorpay_payment_id, razorpay_order_id: razorpay_order_id, razorpay_signature: razorpay_signature, amount: paymentDetails.amount, currency: paymentDetails.currency, status: 'Paid' }).save();
            
            if (req.io) {
                req.io.to('super-admins').emit('newActivity', {
                    type: 'PLAN_UPGRADE',
                    message: `${employer.companyName} has upgraded to the Premium Plan.`,
                    timestamp: new Date(),
                });
            }

            res.status(200).json({ message: 'Payment successful and plan upgraded!', employer });
        } else {
            res.status(400).json({ message: 'Payment verification failed.' });
        }
    } catch (error) {
        console.error('Error verifying Razorpay payment:', error);
        res.status(500).json({ message: 'Server Error' });
    }
});

export default router;