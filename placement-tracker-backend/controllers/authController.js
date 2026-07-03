const Student = require('../models/Student');
const Admin = require('../models/Admin');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @route   POST /api/auth/student/register
 * @desc    Register a new student
 * @access  Public
 */
const registerStudent = asyncHandler(async (req, res) => {
  const { name, email, password, rollNumber, department, batch, cgpa, phone } = req.body;

  if (!name || !email || !password || !rollNumber || !department) {
    return sendError(res, 400, 'Name, email, password, roll number and department are required');
  }

  const existing = await Student.findOne({ $or: [{ email }, { rollNumber }] });
  if (existing) {
    return sendError(res, 409, 'A student with this email already exists');
  }

  const student = await Student.create({
    name,
    email,
    password,
    rollNumber,
    department,
    batch,
    cgpa,
    phone,
  });

  const token = generateToken({ id: student._id, role: 'student' });

  return sendSuccess(res, 201, 'Student registered successfully', {
    token,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      department: student.department,
      batch: student.batch,
      role: student.role,
    },
  });
});

/**
 * @route   POST /api/auth/student/login
 * @desc    Authenticate a student and return a JWT
 * @access  Public
 */
const loginStudent = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 400, 'Email and password are required');
  }

  const student = await Student.findOne({ email }).select('+password');
  if (!student || !(await student.comparePassword(password))) {
    return sendError(res, 401, 'Invalid email or password');
  }

  if (!student.isActive) {
    return sendError(res, 403, 'This account has been deactivated. Contact admin.');
  }

  const token = generateToken({ id: student._id, role: 'student' });

  return sendSuccess(res, 200, 'Login successful', {
    token,
    student: {
      id: student._id,
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      department: student.department,
      batch: student.batch,
      role: student.role,
    },
  });
});

/**
 * @route   POST /api/auth/admin/login
 * @desc    Authenticate an admin and return a JWT
 * @access  Public
 * @note    Admin accounts are created via scripts/seedAdmin.js, not self-registration.
 */
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendError(res, 400, 'email and password are required');
  }

  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    return sendError(res, 401, 'Invalid email or password');
  }

  const token = generateToken({ id: admin._id, role: 'admin' });

  return sendSuccess(res, 200, 'Login successful', {
    token,
    admin: {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

module.exports = { registerStudent, loginStudent, loginAdmin };
