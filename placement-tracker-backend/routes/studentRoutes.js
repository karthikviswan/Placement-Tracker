const express = require('express');
const {
  getMyProfile,
  updateMyProfile,
  getAllStudents,
  getStudentById,
  toggleStudentStatus,
  uploadResume,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Student's own profile
router.get('/me', protect, authorize('student'), getMyProfile);
router.put('/me', protect, authorize('student'), updateMyProfile);

// Resume upload
router.post('/resume', protect, authorize('student'), upload.single('resume'), uploadResume);

// Admin-only student management
router.get('/', protect, authorize('admin'), getAllStudents);
router.get('/:id', protect, authorize('admin'), getStudentById);
router.put('/:id/status', protect, authorize('admin'), toggleStudentStatus);

module.exports = router;
