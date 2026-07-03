const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Admin = require('../models/Admin');
const { sendError } = require('../utils/response');

/**
 * JWT Verification Middleware.
 * Reads the Bearer token from the Authorization header, verifies it,
 * loads the corresponding user (Student or Admin) from the database,
 * and attaches it to req.user along with req.userRole.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 401, 'Not authorized, no token provided');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return sendError(res, 401, 'Not authorized, token is invalid or expired');
    }

    let user;
    if (decoded.role === 'admin') {
      user = await Admin.findById(decoded.id);
    } else if (decoded.role === 'student') {
      user = await Student.findById(decoded.id);
    }

    if (!user) {
      return sendError(res, 401, 'Not authorized, user no longer exists');
    }

    req.user = user;
    req.userRole = decoded.role;
    next();
  } catch (error) {
    return sendError(res, 500, `Authentication error: ${error.message}`);
  }
};

/**
 * Role-Based Access Control middleware.
 * Usage: authorize('admin') or authorize('admin', 'student')
 * Must be used AFTER `protect`.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole || !allowedRoles.includes(req.userRole)) {
      return sendError(
        res,
        403,
        `Access denied: requires role(s) [${allowedRoles.join(', ')}]`
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
