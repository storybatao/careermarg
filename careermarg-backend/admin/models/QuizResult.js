// models/QuizResult.js
import mongoose from 'mongoose'; // Changed from require('mongoose')

const quizResultSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model
    required: true,
    unique: true, // Each user should have only one quiz result document
  },
  quizAnswers: {
    type: Object, // Stores the raw quiz answers
    required: true,
  },
  userInfo: {
    type: Object, // Stores user info at the time of quiz (e.g., name, email, stream, state)
    required: true,
  },
  quizLanguage: {
    type: String, // 'english' or 'hindi'
    required: true,
  },
  recommendedCareers: {
    type: Array, // Array of recommended career objects
    default: [],
  },
  personalityInsights: {
    type: Array, // Array of personality insight objects
    default: [],
  },
  skillsToFocus: {
    type: Array, // Array of skills to focus on objects
    default: [],
  },
}, { timestamps: true }); // Adds createdAt and updatedAt timestamps

const QuizResult = mongoose.model('QuizResult', quizResultSchema);

export default QuizResult; // Changed from module.exports = QuizResult;
