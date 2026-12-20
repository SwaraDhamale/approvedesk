import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Send, ShieldCheck, Info } from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { StatusBadge, PriorityPill } from '../components/StatusBadge.jsx';
import { REQUEST_CATEGORIES, formatCurrency } from '../utils/format.js';

export function SubmitRequestPage() {
  const { user, refreshPendingCount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Office Supplies');
  const [amount, setAmount] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (title.trim().length < 3) {
      setError('Request title must be at least 3 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide a clear description (at least 10 characters).');
      return;
    }
    if (amount !== '' && (Number.isNaN(Number(amount)) || Number(amount) < 0)) {
      setError('Requested amount must be a valid non-negative number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.createRequest({
        title: title.trim(),
        category,
        description: description.trim(),
        amount: amount === '' ? null : Number(amount),
        priority,
      });
      await refreshPendingCount();
      showToast(res.message, 'success');
      navigate('/requests');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="form-grid">
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Request Details</h2>
            <p className="card-subtitle">
              Provide accurate information so your manager can review and decide quickly.
            </p>
          </div>
        </div>
        <div className="card-body">
          {error && (
            <div className="alert alert-error">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="req-title" className="form-label">
                Request title
              </label>
              <input
                id="req-title"
                type="text"
                className="form-control"
                placeholder="e.g. Office supplies & stationery restock"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
              />
            </div>

            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="req-category" className="form-label">
                  Category
                </label>
                <select
                  id="req-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {REQUEST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="req-amount" className="form-label">
                  Requested amount (INR)
                  <span className="form-optional">Optional</span>
                </label>
                <div className="input-prefix-wrap">
                  <span className="input-prefix">₹</span>
                  <input
                    id="req-amount"
                    type="number"
                    min="0"
                    step="1"
                    className="form-control input-with-prefix tabular"
                    placeholder="5000"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <span className="form-label">Priority</span>
              <div className="priority-selector" role="radiogroup" aria-label="Request priority">
                {['low', 'medium', 'high'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={priority === level}
                    className={`priority-option ${priority === level ? 'active' : ''}`}
                    onClick={() => setPriority(level)}
                  >
                    <PriorityPill priority={level} />
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="req-desc" className="form-label">
                Description & justification
                <span className="form-optional tabular">{description.length}/2000</span>
              </label>
              <textarea
                id="req-desc"
                className="form-control"
                style={{ minHeight: 136 }}
                maxLength={2000}
                placeholder="Explain what you need, why it is required, vendor or timeline details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <span className="form-hint">
                Include vendor quote info, deadline, or business impact to speed up approval.
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 10,
                paddingTop: 8,
                borderTop: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/requests')}
                disabled={submitting}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} />
                {submitting ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="preview-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Live Request Preview</h3>
              <p className="card-subtitle">How managers will see your submission</p>
            </div>
          </div>
          <div className="card-body">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="req-id">APR-NEW</span>
              <StatusBadge status="pending" />
              <PriorityPill priority={priority} />
            </div>

            <div
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: title.trim() ? 'var(--text-primary)' : 'var(--text-faint)',
                marginTop: 10,
              }}
            >
              {title.trim() || 'Your request title will appear here'}
            </div>

            <div className="preview-amount tabular">
              {amount !== '' && !Number.isNaN(Number(amount))
                ? formatCurrency(amount)
                : 'Non-monetary'}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span className="role-tag">{category}</span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                by {user?.name} ({user?.department})
              </span>
            </div>

            <div className="detail-description" style={{ fontSize: 12.5 }}>
              {description.trim() ||
                'Add a description explaining the purpose and business justification of this request.'}
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 700,
                fontSize: 13.5,
                color: 'var(--text-primary)',
                marginBottom: 10,
              }}
            >
              <ShieldCheck size={16} color="#2563EB" />
              Approval Guidelines
            </div>
            <ul className="policy-list">
              <li>Leave the amount blank for permission-only or policy exception requests.</li>
              <li>Requests up to ₹10,000 are typically reviewed within 24 business hours.</li>
              <li>You can withdraw a request anytime while it remains in Pending status.</li>
              <li>Once approved or rejected, manager comments are permanently logged in History.</li>
            </ul>
            <div className="alert alert-info" style={{ marginTop: 14, marginBottom: 0, fontSize: 12 }}>
              <Info size={15} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Submitted requests are routed automatically to the Manager Review Queue.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
