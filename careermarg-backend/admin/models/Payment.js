import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    employerId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Employer'
    },
    razorpay_payment_id: {
        type: String,
        required: true,
        unique: true
    },
    razorpay_order_id: {
        type: String,
        required: true
    },
    razorpay_signature: {
        type: String,
        required: true
    },
    amount: { // Stored in the smallest currency unit (e.g., paise for INR)
        type: Number,
        required: true
    },
    currency: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true,
        default: 'Paid'
    },
}, { timestamps: true }); // Adds createdAt and updatedAt fields automatically

const Payment = mongoose.model('Payment', paymentSchema);

export default Payment;