const express = require('express');
const requestController = require('../controllers/requestController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { ROLES } = require('../utils/constants');
const {
  requestIdParamSchema,
  createRequestSchema,
  assignRequestSchema,
  updateStatusSchema,
  listRequestsQuerySchema,
} = require('../validators/requestValidators');

const router = express.Router();

// All request routes require authentication
router.use(authenticate);

// Static routes must be registered before dynamic /:id routes
router.get('/dashboard/stats', authorize(ROLES.ADMIN), requestController.getDashboardStats);
router.get('/employees', authorize(ROLES.ADMIN), requestController.getEmployees);
router.get('/my/stats', authorize(ROLES.EMPLOYEE), requestController.getMyStats);
router.get(
  '/my',
  authorize(ROLES.EMPLOYEE),
  validateRequest(listRequestsQuerySchema),
  requestController.getMyRequests
);

router
  .route('/')
  .post(authorize(ROLES.ADMIN), validateRequest(createRequestSchema), requestController.createRequest)
  .get(
    authorize(ROLES.ADMIN),
    validateRequest(listRequestsQuerySchema),
    requestController.getAllRequests
  );

router.get(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.EMPLOYEE),
  validateRequest(requestIdParamSchema),
  requestController.getRequestById
);

router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN),
  validateRequest(assignRequestSchema),
  requestController.assignEmployee
);

router.patch(
  '/:id/status',
  authorize(ROLES.ADMIN, ROLES.EMPLOYEE),
  validateRequest(updateStatusSchema),
  requestController.updateStatus
);

module.exports = router;
