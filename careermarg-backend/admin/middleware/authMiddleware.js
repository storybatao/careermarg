import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token (excluding the password)
      req.admin = await AdminUser.findById(decoded.adminId).select('-password').populate('role');
      
      if (!req.admin) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const isSuperAdmin = (req, res, next) => {
    if (req.admin && req.admin.role && req.admin.role.name === 'Super Admin') {
        next();
    } else {
        res.status(403).json({ message: 'Not authorized as a Super Admin' });
    }
};


export { protect, isSuperAdmin };
