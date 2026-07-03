const Student = require('../models/Student');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');
const upload = require('../middleware/upload');

/**
 * @route   GET /api/students/me
 * @desc    Get the logged-in student's own profile
 * @access  Private (student)
 */
const getMyProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Profile fetched successfully', req.user);
});

/**
 * @route   PUT /api/students/me
 * @desc    Update the logged-in student's own profile
 * @access  Private (student)
 */
const updateMyProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = ['name', 'department', 'batch', 'cgpa', 'phone', 'skills', 'resumeUrl'];
  const updates = {};

  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const student = await Student.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  return sendSuccess(res, 200, 'Profile updated successfully', student);
});

/**
 * @route   GET /api/students
 * @desc    List all students (with optional filters)
 * @access  Private (admin)
 */
const getAllStudents = asyncHandler(async (req, res) => {
  const { department, batch, search, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (department) filter.department = department;
  if (batch) filter.batch = batch;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { rollNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (Number(page) - 1) * Number(limit);

  const [students, total] = await Promise.all([
    Student.find(filter).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
    Student.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Students fetched successfully', {
    students,
    pagination: { total, page: Number(page), limit: Number(limit) },
  });
});

/**
 * @route   GET /api/students/:id
 * @desc    Get a single student by id
 * @access  Private (admin)
 */
const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return sendError(res, 404, 'Student not found');
  return sendSuccess(res, 200, 'Student fetched successfully', student);
});

/**
 * @route   PUT /api/students/:id/status
 * @desc    Activate/deactivate a student account
 * @access  Private (admin)
 */
const toggleStudentStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    return sendError(res, 400, 'isActive (boolean) is required');
  }

  const student = await Student.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
  if (!student) return sendError(res, 404, 'Student not found');

  return sendSuccess(res, 200, `Student account ${isActive ? 'activated' : 'deactivated'}`, student);
});

/**
 * @route   POST /api/students/resume
 * @desc    Upload resume PDF
 * @access  Private (student)
 */
const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    return sendError(res, 400, 'No file uploaded');
  }

  const resumeUrl = `/resumes/${req.file.filename}`;

  const student = await Student.findByIdAndUpdate(
    req.user._id,
    { resumeUrl },
    { new: true }
  );

  return sendSuccess(res, 200, 'Resume uploaded successfully', { resumeUrl, student });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  getAllStudents,
  getStudentById,
  toggleStudentStatus,
  uploadResume,
};
