import express from 'express';
import PsychometricResult from '../models/PsychometricResult.js'; // Import the Mongoose model
import User from '../models/User.js'; // Import the User model if needed for authentication context

const router = express.Router();

// Middleware to protect routes (assuming this is applied in server.js or similar)
// In a real application, ensure your authentication middleware correctly sets req.user = { _id: 'someUserId' }
// or req.user = 'someUserId'

// POST route to save or update psychometric test results
// This route will handle saving the test results.
// The 'authenticateToken' middleware is assumed to be applied before this route in server.js
router.route('/').post(async (req, res) => {
  try {
    // Log req.user to understand its structure after authentication
    console.log('POST /api/psychometric-results - req.user:', req.user);

    let userId;
    if (req.user && req.user._id) {
      userId = req.user._id;
    } else if (req.user) { // Fallback if req.user is just the ID string
      userId = req.user;
    } else {
      return res.status(401).json({ message: 'User not authenticated or userId not found.' });
    }

    const reportData = req.body;

    if (!reportData || Object.keys(reportData).length === 0) {
      return res.status(400).json({ message: 'Report data is required.' });
    }

    // Find and update the psychometric result for the user.
    // If no document exists for the userId, upsert: true will create a new one.
    // new: true ensures the returned document is the updated/created one.
    const result = await PsychometricResult.findOneAndUpdate(
      { userId: userId },
      { reportData: reportData },
      { upsert: true, new: true, runValidators: true } // runValidators ensures schema validation on update
    );

    // Optionally, update the psychometricReport field in the User model as well
    // This can be useful for quick access to the latest report summary directly from the user object
    await User.findByIdAndUpdate(
      userId,
      { psychometricReport: reportData },
      { new: true, runValidators: true }
    );

    console.log(`Psychometric report saved successfully for user: ${userId}`);
    res.status(200).json({ message: 'Psychometric report saved successfully!', report: result });
  } catch (error) {
    console.error('Error saving psychometric report:', error);
    if (error.code === 11000) { // Duplicate key error (though findOneAndUpdate with upsert should prevent this for unique userId)
        return res.status(409).json({ message: 'A report for this user already exists.' });
    }
    res.status(500).json({ message: 'Server error while saving report.', error: error.message });
  }
});

// GET route to retrieve the psychometric test results for the authenticated user
router.route('/me').get(async (req, res) => {
  try {
    // Log req.user to understand its structure after authentication
    console.log('GET /api/psychometric-results/me - req.user:', req.user);

    let userId;
    if (req.user && req.user._id) {
      userId = req.user._id;
    } else if (req.user) { // Fallback if req.user is just the ID string
      userId = req.user;
    } else {
      return res.status(401).json({ message: 'User not authenticated or userId not found.' });
    }

    const report = await PsychometricResult.findOne({ userId: userId });

    if (!report) {
      console.log(`No psychometric report found for user: ${userId}`);
      return res.status(404).json({ message: 'No psychometric report found for this user.' });
    }

    console.log(`Psychometric report fetched successfully for user: ${userId}`);
    res.status(200).json({ reportData: report.reportData });
  } catch (error) {
    console.error('Error fetching psychometric report:', error);
    res.status(500).json({ message: 'Server error while fetching report.', error: error.message });
  }
});

export default router;
