const mongoose = require('mongoose');
const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const {
  ROLES,
  STATUSES,
  ALLOWED_STATUS_TRANSITIONS,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
} = require('../utils/constants');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const ensureValidObjectId = (id, label = 'ID') => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(`Invalid ${label} format.`, 400);
  }
};

const verifyAssignableEmployee = async (employeeId) => {
  ensureValidObjectId(employeeId, 'employee ID');

  const employee = await User.findById(employeeId).select('-password');
  if (!employee) {
    throw new AppError('Employee not found.', 404);
  }
  if (employee.role !== ROLES.EMPLOYEE) {
    throw new AppError('Requests can only be assigned to users with the EMPLOYEE role.', 400);
  }
  if (!employee.isActive) {
    throw new AppError('Cannot assign a request to an inactive employee.', 400);
  }

  return employee;
};

const buildRequestFilter = ({ status, priority, search, assignedTo }) => {
  const filter = {};

  if (status) {
    filter.status = status;
  }
  if (priority) {
    filter.priority = priority;
  }
  if (assignedTo) {
    filter.assignedTo = assignedTo;
  }
  if (search) {
    const safePattern = escapeRegex(search);
    filter.$or = [
      { title: { $regex: safePattern, $options: 'i' } },
      { description: { $regex: safePattern, $options: 'i' } },
    ];
  }

  return filter;
};

const populateRequestQuery = (query) =>
  query
    .populate('assignedTo', 'name email role isActive')
    .populate('createdBy', 'name email role');

const createServiceRequest = async ({ title, description, priority, assignedTo }, adminUser) => {
  let validAssigneeId = null;

  if (assignedTo) {
    const employee = await verifyAssignableEmployee(assignedTo);
    validAssigneeId = employee._id;
  }

  const created = await ServiceRequest.create({
    title,
    description,
    priority,
    status: STATUSES.PENDING,
    assignedTo: validAssigneeId,
    createdBy: adminUser._id,
  });

  const populated = await populateRequestQuery(ServiceRequest.findById(created._id));
  return populated;
};

const listRequests = async ({ status, priority, search, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT }, assignedTo = null) => {
  const filter = buildRequestFilter({ status, priority, search, assignedTo });
  const skip = (page - 1) * limit;

  const [requests, total] = await Promise.all([
    populateRequestQuery(
      ServiceRequest.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
    ),
    ServiceRequest.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    requests,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

const getRequestById = async (requestId, user) => {
  ensureValidObjectId(requestId, 'request ID');

  const request = await populateRequestQuery(ServiceRequest.findById(requestId));
  if (!request) {
    throw new AppError('Service request not found.', 404);
  }

  if (user.role === ROLES.EMPLOYEE) {
    const assignedId = request.assignedTo?._id?.toString() || null;
    if (assignedId !== user._id.toString()) {
      throw new AppError('You do not have permission to view this service request.', 403);
    }
  }

  return request;
};

const assignEmployeeToRequest = async (requestId, employeeId) => {
  ensureValidObjectId(requestId, 'request ID');

  const [request, employee] = await Promise.all([
    ServiceRequest.findById(requestId),
    verifyAssignableEmployee(employeeId),
  ]);

  if (!request) {
    throw new AppError('Service request not found.', 404);
  }

  if (request.status === STATUSES.COMPLETED || request.status === STATUSES.CANCELLED) {
    throw new AppError(
      `Cannot reassign a request that is already ${request.status.toLowerCase()}.`,
      400
    );
  }

  request.assignedTo = employee._id;
  await request.save();

  const updated = await populateRequestQuery(ServiceRequest.findById(request._id));
  return updated;
};

const updateRequestStatus = async (requestId, newStatus, user) => {
  ensureValidObjectId(requestId, 'request ID');

  const request = await ServiceRequest.findById(requestId);
  if (!request) {
    throw new AppError('Service request not found.', 404);
  }

  if (user.role === ROLES.EMPLOYEE) {
    const assignedId = request.assignedTo ? request.assignedTo.toString() : null;
    if (assignedId !== user._id.toString()) {
      throw new AppError('You can only update the status of requests assigned to you.', 403);
    }
  }

  const currentStatus = request.status;
  if (currentStatus === newStatus) {
    throw new AppError(`Request is already in ${currentStatus} status.`, 400);
  }

  const allowedNext = ALLOWED_STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowedNext.includes(newStatus)) {
    const detail = allowedNext.length
      ? `Allowed transitions from ${currentStatus}: ${allowedNext.join(', ')}.`
      : `No further transitions are allowed from ${currentStatus}.`;
    throw new AppError(
      `Invalid status transition from ${currentStatus} to ${newStatus}. ${detail}`,
      400
    );
  }

  request.status = newStatus;
  await request.save();

  const updated = await populateRequestQuery(ServiceRequest.findById(request._id));
  return updated;
};

const getStatsByMatch = async (matchStage = {}) => {
  const [result] = await ServiceRequest.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: {
          $sum: { $cond: [{ $eq: ['$status', STATUSES.PENDING] }, 1, 0] },
        },
        inProgress: {
          $sum: { $cond: [{ $eq: ['$status', STATUSES.IN_PROGRESS] }, 1, 0] },
        },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', STATUSES.COMPLETED] }, 1, 0] },
        },
        cancelled: {
          $sum: { $cond: [{ $eq: ['$status', STATUSES.CANCELLED] }, 1, 0] },
        },
        highPriority: {
          $sum: { $cond: [{ $eq: ['$priority', 'HIGH'] }, 1, 0] },
        },
      },
    },
    {
      $project: {
        _id: 0,
        total: 1,
        pending: 1,
        inProgress: 1,
        completed: 1,
        cancelled: 1,
        highPriority: 1,
      },
    },
  ]);

  return (
    result || {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      highPriority: 0,
    }
  );
};

const getAdminDashboardStats = async () => {
  const [stats, recentRequests, activeEmployeesCount] = await Promise.all([
    getStatsByMatch({}),
    populateRequestQuery(ServiceRequest.find().sort({ createdAt: -1 }).limit(5)),
    User.countDocuments({ role: ROLES.EMPLOYEE, isActive: true }),
  ]);

  return {
    stats: {
      ...stats,
      activeEmployees: activeEmployeesCount,
    },
    recentRequests,
  };
};

const getEmployeeDashboardStats = async (employeeId) => {
  const stats = await getStatsByMatch({
    assignedTo: new mongoose.Types.ObjectId(employeeId),
  });
  return { stats };
};

const getActiveEmployees = async () => {
  const employees = await User.aggregate([
    {
      $match: {
        role: ROLES.EMPLOYEE,
        isActive: true,
      },
    },
    {
      $lookup: {
        from: 'servicerequests',
        localField: '_id',
        foreignField: 'assignedTo',
        as: 'requests',
      },
    },
    {
      $project: {
        _id: 1,
        name: 1,
        email: 1,
        role: 1,
        isActive: 1,
        createdAt: 1,
        totalAssigned: { $size: '$requests' },
        pendingCount: {
          $size: {
            $filter: {
              input: '$requests',
              as: 'r',
              cond: { $eq: ['$$r.status', STATUSES.PENDING] },
            },
          },
        },
        inProgressCount: {
          $size: {
            $filter: {
              input: '$requests',
              as: 'r',
              cond: { $eq: ['$$r.status', STATUSES.IN_PROGRESS] },
            },
          },
        },
        completedCount: {
          $size: {
            $filter: {
              input: '$requests',
              as: 'r',
              cond: { $eq: ['$$r.status', STATUSES.COMPLETED] },
            },
          },
        },
      },
    },
    { $sort: { name: 1 } },
  ]);

  return employees;
};

module.exports = {
  createServiceRequest,
  listRequests,
  getRequestById,
  assignEmployeeToRequest,
  updateRequestStatus,
  getAdminDashboardStats,
  getEmployeeDashboardStats,
  getActiveEmployees,
};
