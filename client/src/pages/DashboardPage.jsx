import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  PlusCircle,
  ClipboardCheck,
  TrendingUp,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { RequestDetailDrawer } from '../components/RequestDetailDrawer.jsx';
import {
  formatCurrency,
  formatCurrencyCompact,
  formatRelativeDate,
} from '../utils/format.js';

export function DashboardPage() {
  const { user, setPendingCount } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const isManager = user?.role === 'manager';

  const loadStats = useCallback(async () => {
    setError('');
    try {
      const data = await api.getStats();
      setStats(data);
      setPendingCount(data?.counts?.pending || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [setPendingCount]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="loading-center">
        <div className="spinner" />
        <span>Loading approval dashboard...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error">
        <span>Failed to load dashboard: {error}</span>
      </div>
    );
  }

  const counts = stats?.counts || { total: 0, pending: 0, approved: 0, rejected: 0 };
  const amounts = stats?.amounts || { total: 0, pending: 0, approved: 0, rejected: 0 };
  const trend = stats?.trend || [];
  const categories = stats?.categories || [];
  const recent = stats?.recentRequests || [];
  const approvalRate = stats?.approvalRate || 0;

  const maxTrendTotal = Math.max(...trend.map((t) => t.total), 1);
  const maxCategoryCount = Math.max(...categories.map((c) => c.count), 1);

  return (
    <div>
      {/* Welcome header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h2
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--text-primary)',
            }}
          >
            Welcome back, {user?.name?.split(' ')[0]}
          </h2>
          <p style={{ margin: '3px 0 0', fontSize: 13.5, color: 'var(--text-muted)' }}>
            {isManager
              ? counts.pending > 0
                ? `You have ${counts.pending} pending approval ${counts.pending === 1 ? 'request' : 'requests'} awaiting review.`
                : 'All caught up! No pending requests require your decision right now.'
              : counts.pending > 0
                ? `You have ${counts.pending} submitted ${counts.pending === 1 ? 'request' : 'requests'} currently under manager review.`
                : 'Track your submitted requests and approval decisions in one place.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {isManager ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/review')}
            >
              <ClipboardCheck size={16} />
              Open Review Queue
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/submit')}
            >
              <PlusCircle size={16} />
              Submit New Request
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <section className="kpi-grid" aria-label="Approval metrics">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Requests</span>
            <span className="kpi-icon blue">
              <FileText size={18} />
            </span>
          </div>
          <div className="kpi-value tabular">{counts.total}</div>
          <div className="kpi-footer">
            <span>Cumulative volume</span>
            <span className="tabular" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
              {formatCurrencyCompact(amounts.total)}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending Requests</span>
            <span className="kpi-icon amber">
              <Clock size={18} />
            </span>
          </div>
          <div className="kpi-value tabular" style={{ color: 'var(--amber-700)' }}>
            {counts.pending}
          </div>
          <div className="kpi-footer">
            <span>Awaiting decision</span>
            <span className="tabular" style={{ fontWeight: 600, color: 'var(--amber-700)' }}>
              {formatCurrencyCompact(amounts.pending)}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Approved Requests</span>
            <span className="kpi-icon green">
              <CheckCircle2 size={18} />
            </span>
          </div>
          <div className="kpi-value tabular" style={{ color: 'var(--green-700)' }}>
            {counts.approved}
          </div>
          <div className="kpi-footer">
            <span>Approved spend</span>
            <span className="tabular" style={{ fontWeight: 600, color: 'var(--green-700)' }}>
              {formatCurrencyCompact(amounts.approved)}
            </span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Rejected Requests</span>
            <span className="kpi-icon red">
              <XCircle size={18} />
            </span>
          </div>
          <div className="kpi-value tabular" style={{ color: 'var(--red-700)' }}>
            {counts.rejected}
          </div>
          <div className="kpi-footer">
            <span>Declined value</span>
            <span className="tabular" style={{ fontWeight: 600, color: 'var(--red-700)' }}>
              {formatCurrencyCompact(amounts.rejected)}
            </span>
          </div>
        </div>
      </section>

      {/* Analytics Row */}
      <section className="analytics-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Monthly Request Activity</h3>
              <p className="card-subtitle">Status distribution over recent months</p>
            </div>
            <div className="chart-legend">
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--green-600)' }} />
                Approved
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: '#F59E0B' }} />
                Pending
              </span>
              <span className="legend-item">
                <span className="legend-swatch" style={{ background: 'var(--red-600)' }} />
                Rejected
              </span>
            </div>
          </div>

          <div className="card-body">
            {trend.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 16px' }}>
                <p className="empty-desc">No request activity yet to chart.</p>
              </div>
            ) : (
              <div className="bar-chart" role="img" aria-label="Monthly stacked bar chart of requests">
                {trend.map((bucket) => {
                  const totalPct = (bucket.total / maxTrendTotal) * 100;
                  const approvedPct = bucket.total ? (bucket.approved / bucket.total) * 100 : 0;
                  const pendingPct = bucket.total ? (bucket.pending / bucket.total) * 100 : 0;
                  const rejectedPct = bucket.total ? (bucket.rejected / bucket.total) * 100 : 0;
                  return (
                    <div className="bar-group" key={bucket.key}>
                      <div
                        className="bar-stack-wrap"
                        title={`${bucket.label}: ${bucket.approved} approved, ${bucket.pending} pending, ${bucket.rejected} rejected`}
                      >
                        <div className="bar-stack" style={{ height: `${Math.max(totalPct, 6)}%` }}>
                          {bucket.approved > 0 && (
                            <div className="bar-seg approved" style={{ height: `${approvedPct}%` }} />
                          )}
                          {bucket.pending > 0 && (
                            <div className="bar-seg pending" style={{ height: `${pendingPct}%` }} />
                          )}
                          {bucket.rejected > 0 && (
                            <div className="bar-seg rejected" style={{ height: `${rejectedPct}%` }} />
                          )}
                        </div>
                      </div>
                      <span className="bar-count tabular">{bucket.total}</span>
                      <span className="bar-label">{bucket.label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="approval-rate-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <span className="kpi-icon blue" style={{ width: 32, height: 32 }}>
                  <TrendingUp size={16} />
                </span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                    Approval Rate
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    Based on {counts.approved + counts.rejected} decided requests
                  </div>
                </div>
              </div>
              <div
                className="tabular"
                style={{ fontSize: 22, fontWeight: 800, color: 'var(--blue-600)' }}
              >
                {approvalRate}%
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Requests by Category</h3>
              <p className="card-subtitle">Volume and total requested amount</p>
            </div>
          </div>
          <div className="card-body">
            {categories.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 16px' }}>
                <p className="empty-desc">Categories will appear once requests are submitted.</p>
              </div>
            ) : (
              <div className="category-list">
                {categories.slice(0, 6).map((cat) => (
                  <div className="category-row" key={cat.category}>
                    <div className="category-row-top">
                      <span className="category-name">{cat.category}</span>
                      <span className="category-meta tabular">
                        {cat.count} req · {formatCurrencyCompact(cat.totalAmount)}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Recent Requests Table */}
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Recent Requests</h3>
            <p className="card-subtitle">Click any row to inspect details, comments, or take action</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/requests')}
          >
            View all
            <ArrowRight size={14} />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FileText size={22} />
            </div>
            <h4 className="empty-title">No requests yet</h4>
            <p className="empty-desc">
              Submit your first request to start tracking business approvals.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: 8 }}
              onClick={() => navigate('/submit')}
            >
              Submit Request
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Request</th>
                  {isManager && <th>Submitted By</th>}
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Updated</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((req) => (
                  <tr key={req.id} onClick={() => setSelectedRequest(req)}>
                    <td>
                      <span className="req-id">{req.requestNumber}</span>
                    </td>
                    <td className="req-title-cell">
                      <span className="req-title">{req.title}</span>
                      {req.managerComment && (
                        <span className="req-sub">
                          Note: {req.managerComment.slice(0, 48)}
                          {req.managerComment.length > 48 ? '…' : ''}
                        </span>
                      )}
                    </td>
                    {isManager && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Avatar name={req.submittedBy?.name} variant="blue" size="sm" />
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 13 }}>
                              {req.submittedBy?.name || 'Unknown'}
                            </div>
                            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                              {req.submittedBy?.department || '—'}
                            </div>
                          </div>
                        </div>
                      </td>
                    )}
                    <td>
                      <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                        {req.category}
                      </span>
                    </td>
                    <td>
                      {req.amount !== null && req.amount !== undefined ? (
                        <span className="amount-cell">{formatCurrency(req.amount)}</span>
                      ) : (
                        <span className="amount-none">Non-monetary</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                      {formatRelativeDate(req.updatedAt)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          isManager && req.status === 'pending' ? 'btn-primary' : 'btn-secondary'
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRequest(req);
                        }}
                      >
                        {isManager && req.status === 'pending' ? 'Review' : 'View'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onUpdated={() => loadStats()}
        onDeleted={() => loadStats()}
      />
    </div>
  );
}
