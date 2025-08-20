import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Banner title is required.'],
        trim: true,
    },
    subtitle: {
        type: String,
        trim: true,
    },
    imageUrl: {
        type: String,
        required: [true, 'Banner image URL is required.'],
    },
    ctaLink: {
        type: String,
        required: [true, 'A call-to-action link is required.'],
    },
    displayLocation: {
        type: String,
        required: [true, 'Display location is required.'],
        enum: ['Homepage Top', 'Jobs Page Side', 'Dashboard Top'], // Add more locations as needed
        index: true,
    },
    isActive: {
        type: Boolean,
        default: false,
        index: true,
    },
    startDate: {
        type: Date,
    },
    endDate: {
        type: Date,
    },
    impressions: {
        type: Number,
        default: 0,
    },
    clicks: {
        type: Number,
        default: 0,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'AdminUser',
        required: true,
    }
}, { timestamps: true });

const Banner = mongoose.model('Banner', bannerSchema);

export default Banner;