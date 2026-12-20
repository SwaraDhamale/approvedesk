import { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Trash2,
  AlertCircle,
  Clock,
  Send,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { StatusBadge, PriorityPill } from './StatusBadge.jsx';
import { formatCurrency, formatDateTime } from '../utils/format.js';

export function RequestDetailDrawer({ request, onClose, onUpdated, onDeleted }) {
  const { user, refreshPendingCount } = useAuth();
  const { showToast } = useToast();

  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState('');
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  useEffect(() => {
    setComment('');
    setError('');
    setSubmitting('');
    setConfirmWithdraw(false);
  }, [request?.id]);

  useEffect(() => {
    if (!request) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  if (!request) return null;

  const isManager = user?.role === 'manager';
  const isOwner = request.submittedBy?.id === user?.id || request.submittedBy?._id === user?.id;
  const isPending = request.status === 'pending';

  async function handleDecision(decision) {
    setError('');
    const trimmed = comment.trim();
    if (decision === 'rejected' && trimmed.length < 5) {
      setError('Please add a brief comment (at least 5 characters) explaining why you are rejecting this request.');
      return;
    }

    setSubmitting(decision);
    try {
      const res = await api.decideRequest(request.id, { decision, comment: trimmed });
      showToast(res.message, decision === 'approved' ? 'success' : 'info');
      await refreshPendingCount();
      if (onUpdated) onUpdated(res.request);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting('');
    }
  }

  async function handleWithdraw() {
    setError('');
    setSubmitting('withdraw');
    try {
      const res = await api.deleteRequest(request.id);
      showToast(res.message, 'info');
      await refreshPendingCount();
      if (onDeleted) onDeleted(request.id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting('');
    }
  }

  return (
    <div
      className="drawer-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-request-title"
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="req-id">{request.requestNumber}</span>
              <StatusBadge status={request.status} />
              <PriorityPill priority={request.priority} />
            </div>
            <h2 className="drawer-title" id="drawer-request-title">
              {request.title}
            </h2>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="detail-amount-box">
            <div>
              <div className="detail-item-label" style={{ marginBottom: 2 }}>
                Requested Amount
              </div>
              <div className="detail-amount-value tabular">
                {request.amount !== null && request.amount !== undefined
                  ? formatCurrency(request.amount)
                  : 'Non-monetary'}
              </div>
            </div>
            <span className="role-tag">{request.category}</span>
          </div>

          <div className="detail-grid">
            <div>
              <div className="detail-item-label">Submitted By</div>
              <div className="detail-item-value">{request.submittedBy?.name || 'Unknown'}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {request.submittedBy?.jobTitle || 'Employee'} · {request.submittedBy?.department || '—'}
              </div>
            </div>
            <div>
              <div className="detail-item-label">Submitted On</div>
              <div className="detail-item-value">{formatDateTime(request.createdAt)}</div>
            </div>
            {request.reviewedBy && (
              <>
                <div>
                  <div className="detail-item-label">Reviewed By</div>
                  <div className="detail-item-value">{request.reviewedBy.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {request.reviewedBy.jobTitle || 'Manager'}
                  </div>
                </div>
                <div>
                  <div className="detail-item-label">Decision Date</div>
                  <div className="detail-item-value">{formatDateTime(request.reviewedAt)}</div>
                </div>
              </>
            )}
          </div>

          <div>
            <h3 className="detail-section-title">Business Justification & Details</h3>
            <p className="detail-description">{request.description}</p>
          </div>

          {!isPending && (
            <div>
              <h3 className="detail-section-title">Manager Decision Comment</h3>
              <div
                className={`timeline-comment ${request.status}`}
                style={{ marginTop: 0 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 4 }}>
                  <MessageSquare size={14} />
                  {request.reviewedBy?.name || 'Manager'} ({request.status})
                </div>
                <div>
                  {request.managerComment
                    ? request.managerComment
                    : 'No additional comment was provided.'}
                </div>
              </div>
            </div>
          )}

          {isManager && isPending && (
            <div className="decision-box">
              <h3 className="detail-section-title" style={{ color: 'var(--blue-700)', marginBottom: 8 }}>
                Manager Review Action
              </h3>
              <label htmlFor="manager-comment" className="form-label" style={{ marginBottom: 6 }}>
                Decision comment
                <span className="form-optional">Required to reject</span>
              </label>
              <textarea
                id="manager-comment"
                className="form-control"
                style={{ minHeight: 88 }}
                placeholder="Add context, budget notes, or reason for approval/rejection..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                disabled={Boolean(submitting)}
              />
              {error && (
                <div className="alert alert-error" style={{ marginTop: 10, marginBottom: 0 }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}
              <div className="decision-actions">
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={Boolean(submitting)}
                  onClick={() => handleDecision('approved')}
                >
                  <CheckCircle2 size={16} />
                  {submitting === 'approved' ? 'Approving...' : 'Approve Request'}
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  disabled={Boolean(submitting)}
                  onClick={() => handleDecision('rejected')}
                >
                  <XCircle size={16} />
                  {submitting === 'rejected' ? 'Rejecting...' : 'Reject Request'}
                </button>
              </div>
            </div>
          )}

          {!isManager && isPending && isOwner && (
            <div style={{ paddingTop: 4 }}>
              {error && (
                <div className="alert alert-error">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}
              {!confirmWithdraw ? (
                <button
                  type="button"
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setConfirmWithdraw(true)}
                >
                  <Trash2 size={14} />
                  Withdraw Request
                </button>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: 'var(--red-50)',
                    border: '1px solid var(--red-200)',
                  }}
                >
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--red-700)' }}>
                    Permanently withdraw this pending request?
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setConfirmWithdraw(false)}
                      disabled={submitting === 'withdraw'}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={handleWithdraw}
                      disabled={submitting === 'withdraw'}
                    >
                      {submitting === 'withdraw' ? 'Removing...' : 'Confirm'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <h3 className="detail-section-title">Audit History</h3>
            <div className="mini-timeline">
              {(request.history || []).map((entry, idx) => (
                <div className="mini-timeline-item" key={`${entry.action}-${idx}`}>
                  <span className={`mini-timeline-dot ${entry.action}`} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13 }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                      {entry.action === 'submitted' && (
                        <Send size={12} style={{ marginRight: 5, verticalAlign: '-1px' }} />
                      )}
                      {entry.action} by {entry.actorName}
                    </span>
                    <span style={{ fontSize: 11.5, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {formatDateTime(entry.timestamp)}
                    </span>
                  </div>
                  {entry.comment && (
                    <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 3 }}>
                      “{entry.comment}”
                    </div>
                  )}
                </div>
              ))}
              {isPending && (
                <div className="mini-timeline-item">
                  <span
                    className="mini-timeline-dot"
                    style={{ background: '#F59E0B', boxShadow: '0 0 0 1px #FDE68A' }}
                  />
                  <div style={{ fontSize: 12.5, color: 'var(--amber-700)', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Clock size={13} />
                    Awaiting manager review
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
