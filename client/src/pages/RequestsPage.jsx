import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  FileText,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  MessageSquare,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { StatusBadge, PriorityPill } from '../components/StatusBadge.jsx';
import { Avatar } from '../components/Avatar.jsx';
import { RequestDetailDrawer } from '../components/RequestDetailDrawer.jsx';
import { REQUEST_CATEGORIES, formatCurrency, formatDate } from '../utils/format.js';

export function RequestsPage({ defaultStatus = 'all', isReviewQueue = false }) {
  const { user, setPendingCount } = useAuth();
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [statusCounts, setStatusCounts] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [status, setStatus] = useState(defaultStatus);
  const [category, setCategory] = useState('all');
  const [priority, setPriority] = useState('all');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);

  const isManager = user?.role === 'manager';

  useEffect(() => {
    setStatus(defaultStatus);
    setPage(1);
  }, [defaultStatus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listData, statsData] = await Promise.all([
        api.getRequests({
          status,
          category,
          priority,
          sort,
          search: debouncedSearch,
          page,
          limit: 10,
        }),
        api.getStats(),
      ]);
      setRequests(listData.requests || []);
      setPagination(listData.pagination || { page: 1, totalPages: 1, total: 0 });
      if (statsData?.counts) {
        setStatusCounts(statsData.counts);
        setPendingCount(statsData.counts.pending || 0);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, category, priority, sort, debouncedSearch, page, setPendingCount]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const tabs = [
    { id: 'all', label: 'All', count: statusCounts.total },
    { id: 'pending', label: 'Pending', count: statusCounts.pending },
    { id: 'approved', label: 'Approved', count: statusCounts.approved },
    { id: 'rejected', label: 'Rejected', count: statusCounts.rejected },
  ];

  return (
    <div>
      {isReviewQueue && (
        <div
          className="alert alert-info"
          style={{ justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span>
            Showing <strong>{statusCounts.pending}</strong> pending request
            {statusCounts.pending === 1 ? '' : 's'} ready for manager approval or rejection. Click
            any row to review details and leave a decision comment.
          </span>
        </div>
      )}

      <div className="card">
        <div className="table-toolbar">
          <div className="status-tabs" role="tablist" aria-label="Filter by status">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={status === tab.id}
                className={`status-tab ${status === tab.id ? 'active' : ''}`}
                onClick={() => {
                  setStatus(tab.id);
                  setPage(1);
                }}
              >
                {tab.label}
                <span
                  className="tabular"
                  style={{
                    fontSize: 11,
                    padding: '1px 6px',
                    borderRadius: 999,
                    background: status === tab.id ? 'var(--bg-hover)' : 'rgba(148,163,184,0.2)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="toolbar-filters">
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="search"
                className="search-input"
                placeholder="Search ID, title, category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              className="filter-select"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All categories</option>
              {REQUEST_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              className="filter-select"
              aria-label="Filter by priority"
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>

            <select
              className="filter-select"
              aria-label="Sort requests"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amount_desc">Highest amount</option>
              <option value="amount_asc">Lowest amount</option>
            </select>
          </div>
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
            <span>Loading requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <FileText size={22} />
            </div>
            <h4 className="empty-title">No matching requests</h4>
            <p className="empty-desc">
              {status !== 'all' || category !== 'all' || priority !== 'all' || debouncedSearch
                ? 'Try clearing or adjusting your active filters to see more results.'
                : 'No requests have been submitted yet.'}
            </p>
            {status !== 'all' || category !== 'all' || priority !== 'all' || debouncedSearch ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 8 }}
                onClick={() => {
                  setStatus('all');
                  setCategory('all');
                  setPriority('all');
                  setSearch('');
                  setPage(1);
                }}
              >
                Reset Filters
              </button>
            ) : (
              !isManager && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={() => navigate('/submit')}
                >
                  <PlusCircle size={14} />
                  Submit Request
                </button>
              )
            )}
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Request Title</th>
                    {isManager && <th>Employee</th>}
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th style={{ textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req) => (
                    <tr key={req.id} onClick={() => setSelectedRequest(req)}>
                      <td>
                        <span className="req-id">{req.requestNumber}</span>
                      </td>
                      <td className="req-title-cell">
                        <span className="req-title">{req.title}</span>
                        {req.managerComment && (
                          <span className="req-sub">
                            <MessageSquare size={11} />
                            {req.managerComment.slice(0, 44)}
                            {req.managerComment.length > 44 ? '…' : ''}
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
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{req.category}</td>
                      <td>
                        <PriorityPill priority={req.priority} />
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
                        {formatDate(req.createdAt)}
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
                          {isManager && req.status === 'pending' ? 'Review' : 'Details'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <span className="tabular">
                Showing {requests.length} of {pagination.total} request
                {pagination.total === 1 ? '' : 's'}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>
                <span className="tabular" style={{ fontWeight: 600, padding: '0 6px' }}>
                  Page {pagination.page} / {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <RequestDetailDrawer
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onUpdated={() => loadData()}
        onDeleted={() => loadData()}
      />
    </div>
  );
}
