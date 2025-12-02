export default function HabitDayGrid({ days, logs, onToggle }) {
  const isCompleted = (date) => logs.some((log) => new Date(log.date).toDateString() === date.toDateString());

  return (
    <div className="day-grid">
      {days.map((date) => {
        const completed = isCompleted(date);
        return (
          <button
            key={date.toISOString()}
            className={`day ${completed ? 'completed' : ''}`}
            onClick={() => onToggle(date)}
            title={date.toISOString().slice(0, 10)}
          >
            {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
          </button>
        );
      })}
    </div>
  );
}
