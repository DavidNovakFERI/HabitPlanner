import express from 'express';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(habits);
  } catch (err) {
    console.error('Fetch habits error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });

    const habit = new Habit({ userId: req.userId, name, description, color });
    await habit.save();
    res.status(201).json(habit);
  } catch (err) {
    console.error('Create habit error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, description, color } = req.body;
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    if (name !== undefined) habit.name = name;
    if (description !== undefined) habit.description = description;
    if (color !== undefined) habit.color = color;

    await habit.save();
    res.json(habit);
  } catch (err) {
    console.error('Update habit error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    await HabitLog.deleteMany({ habitId: habit._id });
    await habit.deleteOne();
    res.json({ message: 'Habit deleted' });
  } catch (err) {
    console.error('Delete habit error', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
