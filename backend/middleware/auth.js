// ============================================================
// middleware/auth.js - JWT Authentication Middleware
// ============================================================
// "Middleware" in Express is a function that runs BETWEEN
// receiving a request and sending a response.
// This middleware checks if the admin is logged in before
// allowing access to protected routes.

const jwt = require('jsonwebtoken');

// This function is the middleware
const authMiddleware = (req, res, next) => {
  // 1. Get the token from the request headers
  //    The frontend sends it as: Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided. Please log in first.',
    });
  }

  // 2. Extract just the token part (remove "Bearer " prefix)
  const token = authHeader.split(' ')[1];

  // 3. Verify the token is valid and hasn't expired
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach the admin info to the request object for use in routes
    req.admin = decoded;
    // Call next() to continue to the actual route handler
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please log in again.',
    });
  }
};

module.exports = authMiddleware;
