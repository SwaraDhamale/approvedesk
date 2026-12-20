import express from 'express';
import mongoose from 'mongoose';
import {
  Request,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
  REQUEST_STATUSES,
} from '../models/Request.js';
import { getNextRequestNumber } from '../models/Counter.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All request routes require authentication
router.use(authenticate);

// GET /api/requests/meta - Categories, priorities, statuses metadata
router.get('/meta', (_req, res) => {
  res.json({
    categories: REQUEST_CATEGORIES,
    priorities: REQUEST_PRIORITIES,
    statuses: REQUEST_STATUSES,
  });
});

// GET /api/requests/stats - Dashboard metrics scoped by user role
router.get('/stats', async (req, res, next) => {
  try {
    const scopeMatch =
      req.user.role === 'employee'
        ? { submittedBy: new mongoose.Types.ObjectId(req.user._id) }
        : {};

    const [statusSummary, categoryBreakdown, monthlyTrend, recentRequests] = await Promise.all([
      Request.aggregate([
        { $match: scopeMatch },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            totalAmount: { $sum: { $ifNull: ['$amount', 0] } },
          },
        },
      ]),
      Request.aggregate([
        { $match: scopeMatch },
        {
          $group: {
            _id: '$category',
            count: { $sum: 1 },
            approvedAmount: {
              $sum: {
                $cond: [{ $eq: ['$status', 'approved'] }, { $ifNull: ['$amount', 0] }, 0],
              },
            },
            totalAmount: { $sum: { $ifNull: ['$amount', 0] } },
          },
        },
        { $sort: { count: -1, totalAmount: -1 } },
      ]),
      Request.aggregate([
        { $match: scopeMatch },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
              status: '$status',
            },
            count: { $sum: 1 },
            amount: { $sum: { $ifNull: ['$amount', 0] } },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Request.find(scopeMatch)
        .sort({ updatedAt: -1 })
        .limit(6)
        .populate('submittedBy', 'name email department jobTitle role')
        .populate('reviewedBy', 'name email department jobTitle role'),
    ]);

    const counts = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    };
    const amounts = {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
    };

    for (const row of statusSummary) {
      if (row._id in counts) {
        counts[row._id] = row.count;
        amounts[row._id] = row.totalAmount;
      }
      counts.total += row.count;
      amounts.total += row.totalAmount;
    }

    const decidedCount = counts.approved + counts.rejected;
    const approvalRate = decidedCount > 0 ? Math.round((counts.approved / decidedCount) * 100) : 0;

    // Normalize monthly buckets (last 6 active/recent months)
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthMap = new Map();
    for (const item of monthlyTrend) {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;
      if (!monthMap.has(key)) {
        monthMap.set(key, {
          key,
          label: `${monthNames[item._id.month - 1]} ${String(item._id.year).slice(-2)}`,
          pending: 0,
          approved: 0,
          rejected: 0,
          total: 0,
        });
      }
      const bucket = monthMap.get(key);
      if (item._id.status in bucket) {
        bucket[item._id.status] += item.count;
      }
      bucket.total += item.count;
    }

    const categories = categoryBreakdown.map((item) => ({
      category: item._id,
      count: item.count,
      approvedAmount: item.approvedAmount,
      totalAmount: item.totalAmount,
    }));

    return res.json({
      counts,
      amounts,
      approvalRate,
      categories,
      trend: Array.from(monthMap.values()).slice(-6),
      recentRequests: recentRequests.map((r) => r.toJSON()),
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/requests/history - Flattened decision & activity log
router.get('/history', async (req, res, next) => {
  try {
    const scopeMatch = req.user.role === 'employee' ? { submittedBy: req.user._id } : {};
    const { action, limit = '50' } = req.query;
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 50, 1), 200);

    const requests = await Request.find(scopeMatch)
      .sort({ updatedAt: -1 })
      .populate('submittedBy', 'name email department jobTitle role')
      .populate('reviewedBy', 'name email department jobTitle role');

    const events = [];
    for (const request of requests) {
      const entries = Array.isArray(request.history) ? request.history : [];
      for (const entry of entries) {
        if (action && action !== 'all' && entry.action !== action) continue;
        events.push({
          requestId: request._id,
          requestNumber: request.requestNumber,
          title: request.title,
          category: request.category,
          amount: request.amount,
          status: request.status,
          action: entry.action,
          actorName: entry.actorName,
          actorRole: entry.actorRole,
          comment: entry.comment || '',
          timestamp: entry.timestamp,
          submittedBy: request.submittedBy,
        });
      }
    }

    events.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return res.json({
      events: events.slice(0, safeLimit),
      total: events.length,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/requests - List requests with filtering, search, sorting, and pagination
router.get('/', async (req, res, next) => {
  try {
    const {
      status,
      category,
      priority,
      search,
      sort = 'newest',
      page = '1',
      limit = '20',
    } = req.query;

    const filter = {};
    if (req.user.role === 'employee') {
      filter.submittedBy = req.user._id;
    }

    if (status && status !== 'all' && REQUEST_STATUSES.includes(status)) {
      filter.status = status;
    }
    if (category && category !== 'all' && REQUEST_CATEGORIES.includes(category)) {
      filter.category = category;
    }
    if (priority && priority !== 'all' && REQUEST_PRIORITIES.includes(priority)) {
      filter.priority = priority;
    }
    if (search && typeof search === 'string' && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { requestNumber: regex },
        { category: regex },
      ];
    }

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      amount_desc: { amount: -1, createdAt: -1 },
      amount_asc: { amount: 1, createdAt: -1 },
      updated: { updatedAt: -1 },
    };
    const sortQuery = sortMap[sort] || sortMap.newest;

    const safePage = Math.max(parseInt(page, 10) || 1, 1);
    const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    const [requests, total] = await Promise.all([
      Request.find(filter)
        .sort(sortQuery)
        .skip(skip)
        .limit(safeLimit)
        .populate('submittedBy', 'name email department jobTitle role')
        .populate('reviewedBy', 'name email department jobTitle role'),
      Request.countDocuments(filter),
    ]);

    return res.json({
      requests: requests.map((r) => r.toJSON()),
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages: Math.max(Math.ceil(total / safeLimit), 1),
      },
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/requests/:id - Single request detail
router.get('/:id', async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('submittedBy', 'name email department jobTitle role')
      .populate('reviewedBy', 'name email department jobTitle role');

    if (!request) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    if (
      req.user.role === 'employee' &&
      request.submittedBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'You do not have permission to view this request.' });
    }

    return res.json({ request: request.toJSON() });
  } catch (err) {
    return next(err);
  }
});

// POST /api/requests - Submit a new approval request
router.post('/', requireRole('employee', 'manager'), async (req, res, next) => {
  try {
    const { title, category, description, amount, priority } = req.body || {};

    if (!title || typeof title !== 'string' || title.trim().length < 3) {
      return res.status(400).json({ message: 'Request title must be at least 3 characters.' });
    }
    if (!category || !REQUEST_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Please select a valid request category.' });
    }
    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return res.status(400).json({ message: 'Description must be at least 10 characters.' });
    }

    let parsedAmount = null;
    if (amount !== undefined && amount !== null && amount !== '') {
      parsedAmount = Number(amount);
      if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
        return res.status(400).json({ message: 'Requested amount must be a valid non-negative number.' });
      }
      if (parsedAmount > 100000000) {
        return res.status(400).json({ message: 'Requested amount exceeds the allowed maximum.' });
      }
    }

    const parsedPriority = REQUEST_PRIORITIES.includes(priority) ? priority : 'medium';
    const requestNumber = await getNextRequestNumber();

    const created = await Request.create({
      requestNumber,
      title: title.trim(),
      category,
      description: description.trim(),
      amount: parsedAmount,
      currency: 'INR',
      priority: parsedPriority,
      status: 'pending',
      submittedBy: req.user._id,
      history: [
        {
          action: 'submitted',
          actor: req.user._id,
          actorName: req.user.name,
          actorRole: req.user.role,
          comment: 'Request submitted for manager review.',
          timestamp: new Date(),
        },
      ],
    });

    await created.populate('submittedBy', 'name email department jobTitle role');

    return res.status(201).json({
      message: `Request ${created.requestNumber} submitted successfully.`,
      request: created.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/requests/:id/decision - Manager approves or rejects a pending request
router.patch('/:id/decision', requireRole('manager'), async (req, res, next) => {
  try {
    const { decision, comment = '' } = req.body || {};

    if (!['approved', 'rejected'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be either "approved" or "rejected".' });
    }

    const cleanComment = String(comment || '').trim();
    if (decision === 'rejected' && cleanComment.length < 5) {
      return res.status(400).json({
        message: 'Please provide a brief comment (at least 5 characters) explaining why the request is rejected.',
      });
    }

    const now = new Date();
    const updated = await Request.findOneAndUpdate(
      { _id: req.params.id, status: 'pending' },
      {
        $set: {
          status: decision,
          reviewedBy: req.user._id,
          managerComment: cleanComment,
          reviewedAt: now,
        },
        $push: {
          history: {
            action: decision,
            actor: req.user._id,
            actorName: req.user.name,
            actorRole: req.user.role,
            comment: cleanComment,
            timestamp: now,
          },
        },
      },
      { new: true, runValidators: true }
    )
      .populate('submittedBy', 'name email department jobTitle role')
      .populate('reviewedBy', 'name email department jobTitle role');

    if (!updated) {
      const existing = await Request.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ message: 'Request not found.' });
      }
      return res.status(409).json({
        message: `This request has already been ${existing.status} and cannot be modified.`,
      });
    }

    return res.json({
      message: `Request ${updated.requestNumber} ${decision}.`,
      request: updated.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/requests/:id - Employee withdraws their own pending request
router.delete('/:id', async (req, res, next) => {
  try {
    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    const isOwner = request.submittedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'manager') {
      return res.status(403).json({ message: 'You can only withdraw your own requests.' });
    }

    if (request.status !== 'pending') {
      return res.status(409).json({
        message: 'Only pending requests can be withdrawn. Decided requests are kept for audit history.',
      });
    }

    await request.deleteOne();
    return res.json({ message: `Request ${request.requestNumber} withdrawn successfully.` });
  } catch (err) {
    return next(err);
  }
});

export default router;
