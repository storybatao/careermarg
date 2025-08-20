// backend/models/Resource.js

import mongoose from 'mongoose';

// Define the schema for a learning resource
const resourceSchema = new mongoose.Schema({
  // The title or name of the learning resource
  title: {
    type: String,
    required: true,
    trim: true,
  },
  // The URL where the resource can be accessed
  url: {
    type: String,
    required: true,
    trim: true,
    // Basic URL validation using a regex
    match: [
      /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/,
      'Please use a valid URL for the resource.'
    ]
  },
  // The type of resource (e.g., 'Video', 'Article', 'Course', 'Documentation')
  type: {
    type: String,
    enum: ['Video', 'Article', 'Course', 'Documentation', 'Book', 'Podcast', 'Other'], // Enumerate allowed values
    required: true,
  },
  // An array of skill tags associated with this resource
  skillTags: {
    type: [String], // Array of strings
    default: [], // Default to an empty array if no tags are provided
    index: true, // Index this field for faster queries by skill
  },
  // Optional: A brief description of the resource
  description: {
    type: String,
    trim: true,
    default: '',
  },
}, {
  timestamps: true // Automatically add createdAt and updatedAt timestamps
});

// Create the Mongoose model from the schema
const Resource = mongoose.model('Resource', resourceSchema);

export default Resource; // Export the model for use in other files
