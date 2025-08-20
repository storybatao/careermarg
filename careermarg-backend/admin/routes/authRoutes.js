// File: careermarg-backend/admin/routes/authRoutes.js
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// *** IMPORTANT: The path below MUST be '../models/AdminUser.js' ***
// This ensures it looks inside the 'admin' folder, not the main project's models folder.
import AdminUser from '../models/AdminUser.js';

const router = express.Router();

/**
 * @route   POST /api/admin/auth/login
 * @desc    Logs in an admin user and returns a JWT token.
 * @access  Public
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Basic validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide both email and password.' });
    }

    // Find the admin user by email and populate their role information
    const admin = await AdminUser.findOne({ email }).populate('role');
    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    // Compare the provided password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Password incorrect.' });
    }

    // Create JWT payload
    const payload = {
      adminId: admin._id,
      email: admin.email,
      role: admin.role // The entire role object with permissions is included
    };

    // Sign the token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '8h' }, // Token will be valid for 8 hours
      (err, token) => {
        if (err) throw err;
        res.status(200).json({
          token,
          admin: {
            id: admin._id,
            email: admin.email,
            role: admin.role
          }
        });
      }
    );
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ message: 'An internal server error occurred.' });
  }
});

export default router;
