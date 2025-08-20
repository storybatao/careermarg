import mongoose from 'mongoose';

const scholarshipSchema = new mongoose.Schema({
  name: { type: String, required: true },
  provider: { type: String, required: true },
  eligibility: { type: String, required: true },
  amount: { type: String, required: true },
  deadline: { type: Date, required: true },
  link: { type: String, required: true },
  category: {
    type: String,
    enum: ['Merit-Based', 'Need-Based', 'Category-Based', 'Special Category', 'All'],
    required: true
  },
  stream: { type: String, default: 'All' },
  id: { type: String, unique: true, required: true }, // For easy identification like in your other models
}, { timestamps: true });

const Scholarship = mongoose.model('Scholarship', scholarshipSchema);

export default Scholarship;
