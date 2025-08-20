import jwt from 'jsonwebtoken';

/**
 * Authentication middleware for students and general users.
 * It verifies the JWT token from the request header.
 */
export const authenticateToken = (req, res, next) => {
  console.log('[Auth Middleware] Checking for student token...');
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

  if (token == null) {
    console.log('[Auth Middleware] No token provided. Access Denied.');
    return res.status(401).json({ message: 'Authentication token required.' });
  }

  // Verify the token using the secret key
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.error('[Auth Middleware] Token verification failed:', err.message);
      return res.status(403).json({ message: 'Invalid or expired token.' });
    }
    
    // Attach user payload to the request object
    req.user = { ...user, _id: user.userId };
    console.log(`[Auth Middleware] Token verified for user: ${user.email}`);
    next(); // Proceed to the next route handler
  });
};
