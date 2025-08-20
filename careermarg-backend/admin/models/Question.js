// backend/models/Question.js

import mongoose from 'mongoose';

// Define the schema for a single question
const questionSchema = new mongoose.Schema({
  // The actual text of the question
  questionText: {
    type: String,
    required: true,
    trim: true, // Remove whitespace from both ends of a string
  },
  // An array of possible answer options for the question
  options: {
    type: [String], // Array of strings
    required: true,
    // Custom validator to ensure there are at least 2 options
    validate: {
      validator: function(v) {
        return v && v.length >= 2;
      },
      message: 'A question must have at least two options.'
    }
  },
  // The correct answer from the options
  correctAnswer: {
    type: String,
    required: true,
    trim: true,
  },
  // An array of skill tags associated with this question (e.g., 'Python', 'Communication')
  skillTags: {
    type: [String], // Array of strings
    default: [], // Default to an empty array if no tags are provided
    index: true, // Index this field for faster queries by skill
  },
  // The difficulty level of the question
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'], // Enumerate allowed values
    default: 'Medium', // Default difficulty
  },
}, {
  timestamps: true // Automatically add createdAt and updatedAt timestamps
});

// Create the Mongoose model from the schema
const Question = mongoose.model('Question', questionSchema);

export default Question; // Export the model for use in other files
