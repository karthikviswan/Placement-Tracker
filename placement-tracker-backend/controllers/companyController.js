const Company = require('../models/Company');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @route   POST /api/companies
 * @desc    Create a new company
 * @access  Private (admin)
 */
const createCompany = asyncHandler(async (req, res) => {
  const { name, industry, description, website, contactEmail, contactPhone, location } = req.body;

  if (!name) return sendError(res, 400, 'Company name is required');

  const existing = await Company.findOne({ name });
  if (existing) return sendError(res, 409, 'A company with this name already exists');

  const company = await Company.create({
    name,
    industry,
    description,
    website,
    contactEmail,
    contactPhone,
    location,
    createdBy: req.user._id,
  });

  return sendSuccess(res, 201, 'Company created successfully', company);
});

/**
 * @route   GET /api/companies
 * @desc    List all companies (optionally filtered/searched)
 * @access  Private (student, admin)
 */
const getAllCompanies = asyncHandler(async (req, res) => {
  const { search, industry } = req.query;
  const filter = {};

  if (industry) filter.industry = industry;
  if (search) filter.name = { $regex: search, $options: 'i' };

  const companies = await Company.find(filter).sort({ createdAt: -1 });
  return sendSuccess(res, 200, 'Companies fetched successfully', companies);
});

/**
 * @route   GET /api/companies/:id
 * @desc    Get a single company by id
 * @access  Private (student, admin)
 */
const getCompanyById = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) return sendError(res, 404, 'Company not found');
  return sendSuccess(res, 200, 'Company fetched successfully', company);
});

/**
 * @route   PUT /api/companies/:id
 * @desc    Update a company
 * @access  Private (admin)
 */
const updateCompany = asyncHandler(async (req, res) => {
  const allowedUpdates = ['name', 'industry', 'description', 'website', 'contactEmail', 'contactPhone', 'location'];
  const updates = {};
  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const company = await Company.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!company) return sendError(res, 404, 'Company not found');
  return sendSuccess(res, 200, 'Company updated successfully', company);
});

/**
 * @route   DELETE /api/companies/:id
 * @desc    Delete a company
 * @access  Private (admin)
 */
const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndDelete(req.params.id);
  if (!company) return sendError(res, 404, 'Company not found');
  return sendSuccess(res, 200, 'Company deleted successfully');
});

module.exports = {
  createCompany,
  getAllCompanies,
  getCompanyById,
  updateCompany,
  deleteCompany,
};
