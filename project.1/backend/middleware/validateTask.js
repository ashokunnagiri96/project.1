import mongoose from 'mongoose';
import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
const ISO_DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const isValidDateValue = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return true;

  const dateOnlyMatch = ISO_DATE_ONLY_REGEX.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return (
      utcDate.getUTCFullYear() === year &&
      utcDate.getUTCMonth() === month - 1 &&
      utcDate.getUTCDate() === day
    );
  }

  const parsedDate = new Date(trimmed);
  return !Number.isNaN(parsedDate.getTime());
};

export const validateObjectId = (req, res, next) => {
  const { id } = req.params;
  if (!OBJECT_ID_REGEX.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid task ID format',
    });
  }
  next();
};

const collectTaskValidationErrors = (body, { isUpdate = false } = {}) => {
  const errors = [];

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return ['Request body must be a JSON object'];
  }

  const { title, description, priority, status, dueDate } = body;

  if (isUpdate) {
    const updatableFields = ['title', 'description', 'priority', 'status', 'dueDate'];
    const hasAtLeastOneField = updatableFields.some((field) => body[field] !== undefined);
    if (!hasAtLeastOneField) {
      errors.push('Provide at least one field to update (title, description, priority, status, or dueDate)');
      return errors;
    }
  }

  if (!isUpdate) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title is required and must be a non-empty text value');
    } else if (title.trim().length > 150) {
      errors.push('Title cannot exceed 150 characters');
    }
  } else if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      errors.push('Title must be a non-empty text value');
    } else if (title.trim().length > 150) {
      errors.push('Title cannot exceed 150 characters');
    }
  }

  if (description !== undefined) {
    if (typeof description !== 'string') {
      errors.push('Description must be text');
    } else if (description.trim().length > 1000) {
      errors.push('Description cannot exceed 1000 characters');
    }
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);
  }

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
  }

  if (dueDate !== undefined && dueDate !== null) {
    if (!isValidDateValue(dueDate)) {
      errors.push('Due date must be a valid date');
    }
  }

  return errors;
};

export const validateCreateTask = (req, res, next) => {
  const errors = collectTaskValidationErrors(req.body, { isUpdate: false });
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  next();
};

export const validateUpdateTask = (req, res, next) => {
  const errors = collectTaskValidationErrors(req.body, { isUpdate: true });
  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }
  next();
};
