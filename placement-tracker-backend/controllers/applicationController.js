const Application = require('../models/Application');
const PlacementDrive = require('../models/PlacementDrive');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');

const VALID_STATUSES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

/**
 * @route   POST /api/applications
 * @desc    Student applies to a placement drive
 * @access  Private (student)
 */
const applyToDrive = asyncHandler(async (req, res) => {
  const { placementDriveId } = req.body;
  if (!placementDriveId) return sendError(res, 400, 'placementDriveId is required');

  const drive = await PlacementDrive.findById(placementDriveId);
  if (!drive) return sendError(res, 404, 'Placement drive not found');

  if (drive.status === 'Closed') {
    return sendError(res, 400, 'This placement drive is closed for applications');
  }

  if (drive.applicationDeadline && new Date() > new Date(drive.applicationDeadline)) {
    return sendError(res, 400, 'The application deadline for this drive has passed');
  }

  const alreadyApplied = await Application.findOne({
    student: req.user._id,
    placementDrive: placementDriveId,
  });
  if (alreadyApplied) {
    return sendError(res, 409, 'You have already applied to this placement drive');
  }

  const application = await Application.create({
    student: req.user._id,
    placementDrive: placementDriveId,
    status: 'Applied',
    statusHistory: [{ status: 'Applied' }],
  });

  return sendSuccess(res, 201, 'Application submitted successfully', application);
});

/**
 * @route   GET /api/applications/me
 * @desc    Get the logged-in student's own applications
 * @access  Private (student)
 */
const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate({
      path: 'placementDrive',
      select: 'jobRole packageCTC status applicationDeadline company',
      populate: { path: 'company', select: 'name industry' },
    })
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Applications fetched successfully', applications);
});

/**
 * @route   GET /api/applications
 * @desc    List all applications, optionally filtered by drive/student/status
 * @access  Private (admin)
 */
const getAllApplications = asyncHandler(async (req, res) => {
  const { placementDriveId, status, studentId } = req.query;
  const filter = {};
  if (placementDriveId) filter.placementDrive = placementDriveId;
  if (status) filter.status = status;
  if (studentId) filter.student = studentId;

  const applications = await Application.find(filter)
    .populate('student', 'name email rollNumber department batch cgpa')
    .populate({
      path: 'placementDrive',
      select: 'jobRole packageCTC company',
      populate: { path: 'company', select: 'name' },
    })
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Applications fetched successfully', applications);
});

/**
 * @route   GET /api/applications/:id
 * @desc    Get a single application by id
 * @access  Private (admin, or the owning student)
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('student', 'name email rollNumber department batch cgpa')
    .populate({
      path: 'placementDrive',
      populate: { path: 'company', select: 'name industry location' },
    });

  if (!application) return sendError(res, 404, 'Application not found');

  const isOwner = req.userRole === 'student' && application.student._id.toString() === req.user._id.toString();
  if (req.userRole !== 'admin' && !isOwner) {
    return sendError(res, 403, 'You are not authorized to view this application');
  }

  return sendSuccess(res, 200, 'Application fetched successfully', application);
});

/**
 * @route   PUT /api/applications/:id/status
 * @desc    Admin updates the status of an application
 * @access  Private (admin)
 */
const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, remarks } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return sendError(res, 400, `status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const application = await Application.findById(req.params.id);
  if (!application) return sendError(res, 404, 'Application not found');

  application.status = status;
  if (remarks !== undefined) application.remarks = remarks;
  application.statusHistory.push({ status, changedBy: req.user._id });

  await application.save();

  return sendSuccess(res, 200, 'Application status updated successfully', application);
});

/**
 * @route   DELETE /api/applications/:id
 * @desc    Student withdraws their own application (only while status is 'Applied')
 * @access  Private (student)
 */
const withdrawApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id);
  if (!application) return sendError(res, 404, 'Application not found');

  if (application.student.toString() !== req.user._id.toString()) {
    return sendError(res, 403, 'You can only withdraw your own application');
  }

  if (application.status !== 'Applied') {
    return sendError(res, 400, 'Cannot withdraw an application that is already being processed');
  }

  await application.deleteOne();
  return sendSuccess(res, 200, 'Application withdrawn successfully');
});

module.exports = {
  applyToDrive,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  withdrawApplication,
};
