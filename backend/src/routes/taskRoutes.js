import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import requireAuth from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.status && ['Pending', 'In Progress', 'Completed'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json({ tasks });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) return res.status(400).json({ message: 'Task title is required' });
    if (title.length > 120) return res.status(400).json({ message: 'Title must be 120 characters or fewer' });
    const task = await Task.create({
      user: req.userId, title,
      description: String(req.body.description || '').trim(),
      dueDate: req.body.dueDate || null
    });
    res.status(201).json({ task });
  } catch (error) { next(error); }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID' });
    const updates = {};
    if (req.body.title !== undefined) updates.title = String(req.body.title).trim();
    if (req.body.description !== undefined) updates.description = String(req.body.description).trim();
    if (req.body.status !== undefined) updates.status = req.body.status;
    if (req.body.dueDate !== undefined) updates.dueDate = req.body.dueDate || null;
    if (updates.title !== undefined && !updates.title) return res.status(400).json({ message: 'Task title cannot be empty' });
    if (updates.status && !['Pending', 'In Progress', 'Completed'].includes(updates.status)) {
      return res.status(400).json({ message: 'Invalid task status' });
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId }, updates, { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid task ID' });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) { next(error); }
});

export default router;
