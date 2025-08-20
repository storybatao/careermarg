// backend/models/Challenge.js

import mongoose from 'mongoose';

// Define the schema for a single test case within a coding challenge
const testCaseSchema = new mongoose.Schema({
  // The input for this test case (can be any type, so Mixed)
  input: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  // The expected output for this test case (can be any type, so Mixed)
  output: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
}, {
  _id: false // Do not create an _id for sub-documents (test cases)
});

// Define the schema for a coding challenge
const challengeSchema = new mongoose.Schema({
  // The title of the coding challenge
  title: {
    type: String,
    required: true,
    trim: true,
  },
  // The detailed problem statement for the challenge
  problemStatement: {
    type: String,
    required: true,
    trim: true,
  },
  // Initial code snippet to provide to the user (e.g., function signature)
  initialCode: {
    type: String,
    required: true,
    trim: true,
  },
  // An array of test cases to validate the user's solution
  testCases: {
    type: [testCaseSchema], // Array of testCaseSchema sub-documents
    required: true,
    // Custom validator to ensure there is at least 1 test case
    validate: {
      validator: function(v) {
        return v && v.length >= 1;
      },
      message: 'A coding challenge must have at least one test case.'
    }
  },
  // An array of skill tags associated with this challenge (e.g., 'Python', 'JavaScript')
  skillTags: {
    type: [String], // Array of strings
    default: [], // Default to an empty array if no tags are provided
    index: true, // Index this field for faster queries by skill
  },
  // The difficulty level of the challenge
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'], // Enumerate allowed values
    default: 'Medium', // Default difficulty
  },
}, {
  timestamps: true // Automatically add createdAt and updatedAt timestamps
});

// Create the Mongoose model from the schema
const Challenge = mongoose.model('Challenge', challengeSchema);

export default Challenge; // Export the model for use in other files
