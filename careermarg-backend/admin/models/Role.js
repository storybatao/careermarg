// File: careermarg-backend/admin/models/Role.js
import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  // Permissions define what actions a user with this role can perform.
  permissions: {
    dashboard: { view: { type: Boolean, default: false } },
    users: { view: { type: Boolean, default: false }, edit: { type: Boolean, default: false } },
    careers: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    colleges: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    scholarships: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    jobs: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, a: false }, delete: { type: Boolean, default: false } },
    blogs: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    podcasts: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    // *** NEW CODE ADDED HERE ***
    marketing: { view: { type: Boolean, default: false }, manage: { type: Boolean, default: false } },
    // *** END OF NEW CODE ***
    // Role management permissions
    roles: { view: { type: Boolean, default: false }, create: { type: Boolean, default: false }, edit: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
    // Employer management permissions
    employers: { view: { type: Boolean, default: false }, verify: { type: Boolean, default: false }, delete: { type: Boolean, default: false } },
  }
}, { timestamps: true });

const Role = mongoose.model('Role', roleSchema);

export default Role;