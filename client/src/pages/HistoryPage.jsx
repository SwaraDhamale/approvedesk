import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Send,
  History as HistoryIcon,
  MessageSquare,
} from 'lucide-react';
import { api } from '../api/client.js';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { RequestDetailDrawer } from '../components/RequestDetailDrawer.jsx';
import { formatCurrency, formatDateTime } from '../utils/format.js';

export function HistoryPage() {
  const [events, setEvents] = useState([]);
  const [actionFilter, setActionFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getHistory({ action: actionFilter, limit: 100 });
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [actionFilter]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function openRequest(requestId) {
    try {
      const data = await api.getRequest(requestId);
      setSelectedRequest(data.request);
    } catch {
      // Ignore if withdrawn
    }
  }

  return (
    <div className="card">
      <div className="table-toolbar">
        <div className="status-tabs" role="tablist" aria-label="Filter history events">
          {[
            { id: 'all', label: 'All Events' },
            { id: 'approved', label: 'Approved' },
            { id: 'rejected', label: 'Rejected' },
            { id: 'submitted', label: 'Submissions' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={actionFilter === tab.id}
              className={`status-tab ${actionFilter === tab.id ? 'active' : ''}`}
              onClick={() => setActionFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }} className="tabular">
          {events.length} audit log {events.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {error && (
        <div style={{ padding: '16px 20px' }}>
          <div className="alert alert-error" style={{ marginBottom: 0 }}>
            <span>{error}</span>
          </div>
        </div>
      )}

      {loading ? (
        <div className="loading-center">
          <div className="spinner" />
          <span>Loading audit history...</span>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <HistoryIcon size={22} />
          </div>
          <h4 className="empty-title">No history records found</h4>
          <p className="empty-desc">
            Every request submission, approval, and rejection decision will be recorded here with
            timestamps and comments.
          </p>
        </div>
      ) : (
        <div className="timeline-list">
          {events.map((event, idx) => (
            <div className="timeline-item" key={`${event.requestId}-${event.action}-${idx}`}>
              <div className={`timeline-icon ${event.action}`}>
                {event.action === 'approved' && <CheckCircle2 size={17} />}
                {event.action === 'rejected' && <XCircle size={17} />}
                {event.action === 'submitted' && <Send size={15} />}
              </div>

              <div className="timeline-body">
                <div className="timeline-top">
                  <div className="timeline-headline">
                    <strong>{event.actorName}</strong>{' '}
                    <span className={`role-tag ${event.actorRole}`} style={{ margin: '0 4px' }}>
                      {event.actorRole}
                    </span>{' '}
                    {event.action === 'submitted' && 'submitted'}
                    {event.action === 'approved' && 'approved'}
                    {event.action === 'rejected' && 'rejected'}{' '}
                    <button
                      type="button"
                      onClick={() => openRequest(event.requestId)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        fontWeight: 700,
                        color: 'var(--blue-600)',
                        cursor: 'pointer',
                        textDecoration: 'underline',
                        textDecorationColor: 'rgba(37,99,235,0.35)',
                      }}
                    >
                      {event.requestNumber} · {event.title}
                    </button>
                  </div>

                  <span className="timeline-time">{formatDateTime(event.timestamp)}</span>
                </div>

                <div className="timeline-meta-row">
                  <span>{event.category}</span>
                  <span>·</span>
                  <span className="tabular" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {event.amount !== null && event.amount !== undefined
                      ? formatCurrency(event.amount)
                      : 'Non-monetary'}
                  </span>
                  <span>·</span>
                  <span>Current status:</span>
                  <StatusBadge status={event.status} />
                </div>

                {event.comment && (
                  <div
                    className={`timeline-comment ${
                      event.action === 'approved'
                        ? 'approved'
                        : event.action === 'rejected'
                          ? 'rejected'
                          : ''
                    }`}
                  >
                    <MessageSquare
                      size={13}
                      style={{ marginRight: 6, verticalAlign: '-2px', opacity: 0.85 }}
                    />
                    {event.comment}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onUpdated={() => loadHistory()}
        onDeleted={() => loadHistory()}
      />
    </div>
  );
}
