
import mongoose from 'mongoose';

const BroadcastSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    targetAudience: {
        type: String,
        enum: ['All', 'All Students', 'All Employers'],
        required: true,
    },
    imageUrl: {
        type: String,
    },
    ctaButton: {
        text: String,
        url: String,
    },
    sentBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AdminUser',
        required: true,
    },
}, { timestamps: true });

const Broadcast = mongoose.model('Broadcast', BroadcastSchema);
export default Broadcast;