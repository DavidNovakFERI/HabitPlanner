import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import HabitList from '../components/HabitList';
import HabitForm from '../components/HabitForm';

export default function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHabits = async () => {
      try {
        const res = await api.get('/api/habits');
        setHabits(res.data);
      } catch (err) {
        setError('Could not load habits');
        if (err.response?.status === 401) {
          logout();
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchHabits();
  }, [logout, navigate]);

  const handleCreated = (habit) => {
    setHabits((prev) => [habit, ...prev]);
  };

  const handleDeleted = (habitId) => {
    setHabits((prev) => prev.filter((h) => h._id !== habitId));
  };

  return (
    <div className="layout">
      <header className="topbar">
        <div>
          <h1>Habit Planner</h1>
          <p className="muted">{user?.email}</p>
        </div>
        <button className="btn ghost" onClick={() => { logout(); navigate('/login'); }}>
          Log out
        </button>
      </header>

      <main>
        <div className="grid">
          <section className="card">
            <h2>Create a habit</h2>
            <HabitForm onCreated={handleCreated} />
          </section>
          <section className="card">
            <h2>Your habits</h2>
              {loading ? <p>Loading...</p> : <HabitList habits={habits} onDeleted={handleDeleted} />}
            {error && <div className="error">{error}</div>}
          </section>
        </div>
      </main>
    </div>
  );
}
