import express from 'express';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import auth from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

const normalizeDate = (dateStr) => {
  const date = new Date(dateStr);
  date.setUTCHours(0, 0, 0, 0);
  return date;
};

router.post('/toggle', async (req, res) => {
  try {
    const { habitId, date } = req.body;
    if (!habitId || !date) return res.status(400).json({ message: 'habitId and date are required' });

    const habit = await Habit.findOne({ _id: habitId, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const normalizedDate = normalizeDate(date);
    const existing = await HabitLog.findOne({ habitId, date: normalizedDate });

    if (existing) {
      await existing.deleteOne();
      return res.json({ completed: false });
    }

    await HabitLog.create({ habitId, date: normalizedDate, completed: true });
    return res.json({ completed: true });
  } catch (err) {
    console.error('Toggle log error', err);
    if (err.code === 11000) return res.json({ completed: true });
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/:habitId', async (req, res) => {
  try {
    const { from, to } = req.query;
    const { habitId } = req.params;
    const habit = await Habit.findOne({ _id: habitId, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const query = { habitId };
    if (from || to) {
      query.date = {};
      if (from) query.date.$gte = normalizeDate(from);
      if (to) query.date.$lte = normalizeDate(to);
    }

    const logs = await HabitLog.find(query).sort({ date: -1 });
    res.json(logs);
  } catch (err) {
    console.error('Get logs error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
