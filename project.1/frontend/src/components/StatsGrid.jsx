function StatsGrid({ stats, activeView, onSelectView }) {
  const cards = [
    {
      id: 'all',
      label: 'Total Tasks',
      value: stats.total,
      accent: 'stat-accent-primary',
      helper: 'All tasks in workspace',
    },
    {
      id: 'Pending',
      label: 'Pending Tasks',
      value: stats.pending,
      accent: 'stat-accent-amber',
      helper: 'Waiting to be started',
    },
    {
      id: 'Completed',
      label: 'Completed Tasks',
      value: stats.completed,
      accent: 'stat-accent-green',
      helper: 'Finished and closed',
    },
    {
      id: 'overdue',
      label: 'Overdue Tasks',
      value: stats.overdue,
      accent: 'stat-accent-red',
      helper: 'Past due date',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Task statistics">
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          className={`stat-card ${card.accent} ${
            activeView === card.id ? 'stat-card-active' : ''
          }`}
          onClick={() => onSelectView(card.id)}
        >
          <span className="stat-label">{card.label}</span>
          <strong className="stat-value">{card.value}</strong>
          <span className="stat-helper">{card.helper}</span>
        </button>
      ))}
    </section>
  );
}

export default StatsGrid;
