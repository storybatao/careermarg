import mongoose from 'mongoose';

const psychometricResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // Each user has one definitive report
  },
  reportData: {
    type: Object, // Stores the entire JSON report from the AI
    required: true,
  },
}, { timestamps: true });

const PsychometricResult = mongoose.model('PsychometricResult', psychometricResultSchema);

export default PsychometricResult;
