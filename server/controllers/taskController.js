const Task = require('../models/Task');

// @desc    Get user tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(tasks);
  } catch (error) {
    console.error('[Get Tasks Error]', error);
    return res.status(500).json({ message: 'Failed to retrieve tasks' });
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, category, priority } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const task = await Task.create({
      title: title.trim(),
      category: category || 'General',
      priority: priority || 'Medium',
      completed: false,
      user: req.user._id
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error('[Create Task Error]', error);
    return res.status(400).json({ message: error.message || 'Failed to create task' });
  }
};

// @desc    Update task status or fields
// @route   PATCH /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const { title, category, priority, completed } = req.body;

    if (title !== undefined) task.title = title.trim();
    if (category !== undefined) task.category = category;
    if (priority !== undefined) task.priority = priority;

    if (completed !== undefined) {
      task.completed = completed;
      task.completedAt = completed ? new Date() : null;
    }

    const updatedTask = await task.save();
    return res.json(updatedTask);
  } catch (error) {
    console.error('[Update Task Error]', error);
    return res.status(500).json({ message: 'Failed to update task' });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await Task.deleteOne({ _id: req.params.id });
    return res.json({ message: 'Task deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('[Delete Task Error]', error);
    return res.status(500).json({ message: 'Failed to delete task' });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask
};
