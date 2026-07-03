const express = require('express');
const {
  createDrive,
  getAllDrives,
  getDriveById,
  updateDrive,
  deleteDrive,
} = require('../controllers/placementDriveController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router
  .route('/')
  .get(protect, authorize('admin', 'student'), getAllDrives)
  .post(protect, authorize('admin'), createDrive);

router
  .route('/:id')
  .get(protect, authorize('admin', 'student'), getDriveById)
  .put(protect, authorize('admin'), updateDrive)
  .delete(protect, authorize('admin'), deleteDrive);

module.exports = router;
