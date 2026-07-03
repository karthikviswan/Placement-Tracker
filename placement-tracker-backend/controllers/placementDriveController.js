const PlacementDrive = require('../models/PlacementDrive');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @route   POST /api/drives
 * @desc    Create a new placement drive
 * @access  Private (admin)
 */
const createDrive = asyncHandler(async (req, res) => {
  const {
    company,
    jobRole,
    description,
    jobType,
    packageCTC,
    eligibility,
    driveDate,
    applicationDeadline,
    status,
  } = req.body;

  if (!company || !jobRole || !applicationDeadline) {
    return sendError(res, 400, 'company, jobRole and applicationDeadline are required');
  }

  const drive = await PlacementDrive.create({
    company,
    jobRole,
    description,
    jobType,
    packageCTC,
    eligibility,
    driveDate,
    applicationDeadline,
    status,
    createdBy: req.user._id,
  });

  const populated = await drive.populate('company', 'name industry location');
  return sendSuccess(res, 201, 'Placement drive created successfully', populated);
});

/**
 * @route   GET /api/drives
 * @desc    List all placement drives.
 *          When called by a student, results are filtered to drives the
 *          student is eligible for (department / batch / minimum CGPA),
 *          unless ?all=true is explicitly passed.
 * @access  Private (student, admin)
 */
const getAllDrives = asyncHandler(async (req, res) => {
  const { status, all } = req.query;
  const filter = {};
  if (status) filter.status = status;

  if (req.userRole === 'student' && all !== 'true') {
    const student = req.user;
    filter.$and = [
      {
        $or: [
          { 'eligibility.allowedDepartments': { $size: 0 } },
          { 'eligibility.allowedDepartments': student.department },
        ],
      },
      {
        $or: [
          { 'eligibility.allowedBatches': { $size: 0 } },
          { 'eligibility.allowedBatches': student.batch },
        ],
      },
      { 'eligibility.minCgpa': { $lte: student.cgpa ?? 0 } },
    ];
  }

  const drives = await PlacementDrive.find(filter)
    .populate('company', 'name industry location')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Placement drives fetched successfully', drives);
});

/**
 * @route   GET /api/drives/:id
 * @desc    Get a single placement drive by id
 * @access  Private (student, admin)
 */
const getDriveById = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findById(req.params.id).populate(
    'company',
    'name industry location website'
  );
  if (!drive) return sendError(res, 404, 'Placement drive not found');
  return sendSuccess(res, 200, 'Placement drive fetched successfully', drive);
});

/**
 * @route   PUT /api/drives/:id
 * @desc    Update a placement drive
 * @access  Private (admin)
 */
const updateDrive = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'jobRole',
    'description',
    'jobType',
    'packageCTC',
    'eligibility',
    'driveDate',
    'applicationDeadline',
    'status',
  ];
  const updates = {};
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const drive = await PlacementDrive.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('company', 'name industry location');

  if (!drive) return sendError(res, 404, 'Placement drive not found');
  return sendSuccess(res, 200, 'Placement drive updated successfully', drive);
});

/**
 * @route   DELETE /api/drives/:id
 * @desc    Delete a placement drive
 * @access  Private (admin)
 */
const deleteDrive = asyncHandler(async (req, res) => {
  const drive = await PlacementDrive.findByIdAndDelete(req.params.id);
  if (!drive) return sendError(res, 404, 'Placement drive not found');
  return sendSuccess(res, 200, 'Placement drive deleted successfully');
});

module.exports = {
  createDrive,
  getAllDrives,
  getDriveById,
  updateDrive,
  deleteDrive,
};
