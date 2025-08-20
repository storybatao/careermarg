import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Coupon code is required.'],
        unique: true,
        trim: true,
        uppercase: true, // Converts coupon code to uppercase automatically
    },
    discountPercentage: {
        type: Number,
        required: [true, 'Discount percentage is required.'],
        min: 1,
        max: 100,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    expiryDate: {
        type: Date,
        required: [true, 'Expiry date is required.'],
    },
    usageLimit: {
        type: Number,
        required: [true, 'Usage limit is required.'],
        min: 1,
    },
    timesUsed: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

const Coupon = mongoose.model('Coupon', couponSchema);

export default Coupon;