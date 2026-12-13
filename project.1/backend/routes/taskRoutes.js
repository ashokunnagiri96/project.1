import express from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import {
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
} from '../middleware/validateTask.js';

const router = express.Router();

router.route('/').get(getTasks).post(validateCreateTask, createTask);

router
  .route('/:id')
  .get(validateObjectId, getTaskById)
  .put(validateObjectId, validateUpdateTask, updateTask)
  .delete(validateObjectId, deleteTask);

export default router;
