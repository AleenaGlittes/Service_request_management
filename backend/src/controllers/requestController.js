const asyncHandler = require('../utils/asyncHandler');
const requestService = require('../services/requestService');

const createRequest = asyncHandler(async (req, res) => {
  const request = await requestService.createServiceRequest(req.body, req.user);

  res.status(201).json({
    success: true,
    message: 'Service request created successfully.',
    data: request,
  });
});

const getAllRequests = asyncHandler(async (req, res) => {
  const result = await requestService.listRequests(req.query);

  res.status(200).json({
    success: true,
    data: result.requests,
    pagination: result.pagination,
  });
});

const getMyRequests = asyncHandler(async (req, res) => {
  const result = await requestService.listRequests(req.query, req.user._id);

  res.status(200).json({
    success: true,
    data: result.requests,
    pagination: result.pagination,
  });
});

const getMyStats = asyncHandler(async (req, res) => {
  const result = await requestService.getEmployeeDashboardStats(req.user._id);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getDashboardStats = asyncHandler(async (_req, res) => {
  const result = await requestService.getAdminDashboardStats();

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getEmployees = asyncHandler(async (_req, res) => {
  const employees = await requestService.getActiveEmployees();

  res.status(200).json({
    success: true,
    data: employees,
  });
});

const getRequestById = asyncHandler(async (req, res) => {
  const request = await requestService.getRequestById(req.params.id, req.user);

  res.status(200).json({
    success: true,
    data: request,
  });
});

const assignEmployee = asyncHandler(async (req, res) => {
  const request = await requestService.assignEmployeeToRequest(
    req.params.id,
    req.body.employeeId
  );

  res.status(200).json({
    success: true,
    message: 'Employee assigned successfully.',
    data: request,
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const request = await requestService.updateRequestStatus(
    req.params.id,
    req.body.status,
    req.user
  );

  res.status(200).json({
    success: true,
    message: 'Request status updated successfully.',
    data: request,
  });
});

module.exports = {
  createRequest,
  getAllRequests,
  getMyRequests,
  getMyStats,
  getDashboardStats,
  getEmployees,
  getRequestById,
  assignEmployee,
  updateStatus,
};
