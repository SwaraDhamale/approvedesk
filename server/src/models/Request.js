import mongoose from 'mongoose';

export const REQUEST_CATEGORIES = [
  'Office Supplies',
  'Software & SaaS',
  'Travel & Expenses',
  'Hardware & Equipment',
  'Marketing',
  'Training & Events',
  'Operations',
  'Other',
];

export const REQUEST_STATUSES = ['pending', 'approved', 'rejected'];
export const REQUEST_PRIORITIES = ['low', 'medium', 'high'];

const historyEntrySchema = new mongoose.Schema(
  {
    action: {
      type: String,
      enum: ['submitted', 'approved', 'rejected'],
      required: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    actorName: {
      type: String,
      required: true,
      trim: true,
    },
    actorRole: {
      type: String,
      enum: ['employee', 'manager'],
      required: true,
    },
    comment: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Comment cannot exceed 1000 characters'],
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const requestSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      unique: true,
      index: true,
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Request title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: REQUEST_CATEGORIES,
        message: 'Invalid request category',
      },
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    amount: {
      type: Number,
      default: null,
      min: [0, 'Amount cannot be negative'],
      max: [100000000, 'Amount exceeds maximum allowed limit'],
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR'],
    },
    priority: {
      type: String,
      enum: REQUEST_PRIORITIES,
      default: 'medium',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'pending',
      index: true,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    managerComment: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Manager comment cannot exceed 1000 characters'],
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    history: {
      type: [historyEntrySchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id;
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

requestSchema.index({ createdAt: -1 });
requestSchema.index({ status: 1, createdAt: -1 });
requestSchema.index({ title: 'text', description: 'text', requestNumber: 'text' });

export const Request = mongoose.model('Request', requestSchema);
