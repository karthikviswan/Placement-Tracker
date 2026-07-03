const mongoose = require('mongoose');

const placementDriveSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: [true, 'Drive must belong to a company'],
    },
    jobRole: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    jobType: {
      type: String,
      enum: ['Full-Time', 'Internship', 'Internship + PPO'],
      default: 'Full-Time',
    },
    packageCTC: {
      type: String, // kept as string to allow ranges like "6-8 LPA"
      trim: true,
    },
    eligibility: {
      minCgpa: { type: Number, default: 0 },
      allowedDepartments: { type: [String], default: [] }, // empty = all departments
      allowedBatches: { type: [String], default: [] }, // empty = all batches
    },
    driveDate: {
      type: Date,
    },
    applicationDeadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    status: {
      type: String,
      enum: ['Upcoming', 'Ongoing', 'Closed'],
      default: 'Upcoming',
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PlacementDrive', placementDriveSchema);
