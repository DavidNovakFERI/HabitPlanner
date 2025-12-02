import { useEffect, useState } from 'react';
import api from '../api/axios';
import HabitDayGrid from './HabitDayGrid';

const daysArray = (days) => {
  const arr = [];
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    arr.push(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())));
  }
  return arr.reverse();
};

export default function HabitList({ habits, onDeleted }) {
  const [logs, setLogs] = useState({});
  const days = daysArray(14);

  useEffect(() => {
    const fetchLogs = async () => {
      const map = {};
      for (const habit of habits) {
        const from = days[0].toISOString().slice(0, 10);
        const to = days[days.length - 1].toISOString().slice(0, 10);
        const res = await api.get(`/api/logs/${habit._id}?from=${from}&to=${to}`);
        map[habit._id] = res.data;
      }
      setLogs(map);
    };
    if (habits.length > 0) fetchLogs();
  }, [habits]);

  const toggleDay = async (habitId, date) => {
    await api.post('/api/logs/toggle', { habitId, date });
    setLogs((prev) => {
      const key = date.toISOString();
      const existing = prev[habitId]?.find((l) => new Date(l.date).toISOString() === key);
      let updatedHabitLogs = prev[habitId] || [];
      if (existing) {
        updatedHabitLogs = updatedHabitLogs.filter((l) => new Date(l.date).toISOString() !== key);
      } else {
        updatedHabitLogs = [...updatedHabitLogs, { habitId, date, completed: true }];
      }
      return { ...prev, [habitId]: updatedHabitLogs };
    });
  };

  const deleteHabit = async (habitId) => {
    await api.delete(`/api/habits/${habitId}`);
    onDeleted(habitId);
  };

  if (!habits.length) return <p className="muted">No habits yet.</p>;

  return (
    <div className="habit-list">
      {habits.map((habit) => (
        <div className="habit" key={habit._id}>
          <div className="habit-header">
            <div>
              <div className="pill" style={{ background: habit.color || '#6366f1' }} />
              <h3>{habit.name}</h3>
              {habit.description && <p className="muted">{habit.description}</p>}
            </div>
            <button className="btn ghost" onClick={() => deleteHabit(habit._id)}>
              Delete
            </button>
          </div>
          <HabitDayGrid
            days={days}
            logs={logs[habit._id] || []}
            onToggle={(date) => toggleDay(habit._id, date)}
          />
        </div>
      ))}
    </div>
  );
}
