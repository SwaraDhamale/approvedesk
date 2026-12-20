export function StatusBadge({ status }) {
  const safe = ['pending', 'approved', 'rejected'].includes(status) ? status : 'pending';
  return (
    <span className={`status-badge status-${safe}`}>
      <span className="status-dot" />
      {safe}
    </span>
  );
}

export function PriorityPill({ priority }) {
  const safe = ['low', 'medium', 'high'].includes(priority) ? priority : 'medium';
  return (
    <span className={`priority-pill priority-${safe}`}>
      <span className="priority-dot" />
      {safe}
    </span>
  );
}
