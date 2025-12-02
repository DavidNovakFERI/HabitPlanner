import { useState } from 'react';
import api from '../api/axios';

export default function HabitForm({ onCreated }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366f1');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/habits', { name, description, color });
      onCreated(res.data);
      setName('');
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create habit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit}>
      <label>Name</label>
      <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Drink water" />
      <label>Description</label>
      <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="8 glasses" />
      <label>Color</label>
      <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
      {error && <div className="error">{error}</div>}
      <button type="submit" className="btn" disabled={loading}>
        {loading ? 'Saving...' : 'Add habit'}
      </button>
    </form>
  );
}
