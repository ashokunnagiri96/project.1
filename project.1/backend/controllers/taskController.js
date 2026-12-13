import Task from '../models/Task.js';

const buildTaskPayload = (body) => {
  const payload = {};

  if (body.title !== undefined) payload.title = body.title.trim();
  if (body.description !== undefined) payload.description = body.description.trim();
  if (body.priority !== undefined) payload.priority = body.priority;
  if (body.status !== undefined) payload.status = body.status;
  if (body.dueDate !== undefined) {
    const trimmedDate = typeof body.dueDate === 'string' ? body.dueDate.trim() : body.dueDate;
    payload.dueDate = trimmedDate === '' || trimmedDate === null ? null : new Date(trimmedDate);
  }

  return payload;
};

const createNotFoundError = (id) => {
  const error = new Error(`Task not found with id: ${id}`);
  error.statusCode = 404;
  return error;
};

// @desc    Get all tasks (supports optional search, status, priority, overdue filters)
// @route   GET /api/tasks
export const getTasks = async (req, res, next) => {
  try {
    const { search, status, priority, overdue } = req.query;
    const filter = {};

    if (typeof search === 'string' && search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escapedSearch, 'i');
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (typeof status === 'string' && status && status !== 'All') {
      filter.status = status;
    }

    if (typeof priority === 'string' && priority && priority !== 'All') {
      filter.priority = priority;
    }

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    if (overdue === 'true') {
      filter.dueDate = { $lt: startOfToday };
      if (filter.status) {
        filter.status = filter.status === 'Completed' ? { $in: [] } : filter.status;
      } else {
        filter.status = { $ne: 'Completed' };
      }
    }

    const [tasks, allTasks] = await Promise.all([
      Task.find(filter).sort({ createdAt: -1 }),
      Task.find({}, 'status dueDate'),
    ]);

    const stats = allTasks.reduce(
      (acc, task) => {
        acc.total += 1;
        if (task.status === 'Pending') acc.pending += 1;
        if (task.status === 'In Progress') acc.inProgress += 1;
        if (task.status === 'Completed') acc.completed += 1;
        if (task.dueDate && task.dueDate < startOfToday && task.status !== 'Completed') {
          acc.overdue += 1;
        }
        return acc;
      },
      { total: 0, pending: 0, inProgress: 0, completed: 0, overdue: 0 }
    );

    res.status(200).json({
      success: true,
      count: tasks.length,
      stats,
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(createNotFoundError(req.params.id));
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
export const createTask = async (req, res, next) => {
  try {
    const taskData = buildTaskPayload(req.body);
    const task = await Task.create(taskData);

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing task
// @route   PUT /api/tasks/:id
export const updateTask = async (req, res, next) => {
  try {
    const updates = buildTaskPayload(req.body);

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!task) {
      return next(createNotFoundError(req.params.id));
    }

    res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return next(createNotFoundError(req.params.id));
    }

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};
