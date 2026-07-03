const express = require('express');
const {
  applyToDrive,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('student'), applyToDrive);
router.get('/me', protect, authorize('student'), getMyApplications);
router.get('/', protect, authorize('admin'), getAllApplications);
router.get('/:id', protect, authorize('admin', 'student'), getApplicationById);
router.put('/:id/status', protect, authorize('admin'), updateApplicationStatus);
router.delete('/:id', protect, authorize('student'), withdrawApplication);

module.exports = router;
