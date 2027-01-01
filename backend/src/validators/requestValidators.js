const { z } = require('zod');
const mongoose = require('mongoose');
const {
  PRIORITY_VALUES,
  STATUS_VALUES,
  DEFAULT_PAGE,
  DEFAULT_LIMIT,
  MAX_LIMIT,
} = require('../utils/constants');

const objectIdSchema = z
  .string()
  .trim()
  .refine((val) => mongoose.isValidObjectId(val), {
    message: 'Invalid identifier format',
  });

const requestIdParamSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
});

const createRequestSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Title is required' })
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(150, 'Title cannot exceed 150 characters'),
    description: z
      .string({ required_error: 'Description is required' })
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(2000, 'Description cannot exceed 2000 characters'),
    priority: z
      .enum(PRIORITY_VALUES, {
        errorMap: () => ({
          message: `Priority must be one of: ${PRIORITY_VALUES.join(', ')}`,
        }),
      })
      .default('MEDIUM'),
    assignedTo: objectIdSchema.optional().nullable(),
  }),
});

const assignRequestSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    employeeId: objectIdSchema,
  }),
});

const updateStatusSchema = z.object({
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    status: z.enum(STATUS_VALUES, {
      errorMap: () => ({
        message: `Status must be one of: ${STATUS_VALUES.join(', ')}`,
      }),
    }),
  }),
});

const listRequestsQuerySchema = z.object({
  query: z.object({
    status: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === '' || val === 'ALL' ? undefined : val))
      .refine((val) => val === undefined || STATUS_VALUES.includes(val), {
        message: `Status filter must be one of: ${STATUS_VALUES.join(', ')}`,
      }),
    priority: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val === '' || val === 'ALL' ? undefined : val))
      .refine((val) => val === undefined || PRIORITY_VALUES.includes(val), {
        message: `Priority filter must be one of: ${PRIORITY_VALUES.join(', ')}`,
      }),
    search: z
      .string()
      .trim()
      .max(100, 'Search query cannot exceed 100 characters')
      .optional(),
    page: z
      .preprocess(
        (val) => (val === undefined || val === '' ? DEFAULT_PAGE : Number(val)),
        z.number().int().min(1, 'Page must be at least 1')
      )
      .default(DEFAULT_PAGE),
    limit: z
      .preprocess(
        (val) => (val === undefined || val === '' ? DEFAULT_LIMIT : Number(val)),
        z.number().int().min(1, 'Limit must be at least 1').max(MAX_LIMIT, `Limit cannot exceed ${MAX_LIMIT}`)
      )
      .default(DEFAULT_LIMIT),
  }),
});

module.exports = {
  requestIdParamSchema,
  createRequestSchema,
  assignRequestSchema,
  updateStatusSchema,
  listRequestsQuerySchema,
};
