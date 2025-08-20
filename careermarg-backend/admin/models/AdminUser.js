// File: careermarg-backend/admin/models/AdminUser.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const adminUserSchema = new mongoose.Schema({
  // *** NEW CODE ADDED HERE ***
  name: {
    type: String,
    required: [true, 'Name is required.'],
    trim: true,
  },
  // *** END OF NEW CODE ***
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
  },
  // Each admin user must have a role assigned.
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: true
  }
}, { timestamps: true });

// Middleware to automatically hash the password before saving
adminUserSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

const AdminUser = mongoose.model('AdminUser', adminUserSchema);

export default AdminUser;