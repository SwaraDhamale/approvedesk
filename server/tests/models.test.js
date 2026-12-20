import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { User } from '../src/models/User.js';
import { Request, REQUEST_CATEGORIES, REQUEST_STATUSES } from '../src/models/Request.js';
import { signToken } from '../src/middleware/auth.js';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'test-secret-key';

test('User model hashes and compares passwords properly', async () => {
  const hash = await User.hashPassword('Secret@123');
  assert.notEqual(hash, 'Secret@123');

  const user = new User({
    name: 'Test Employee',
    email: 'test@approvedesk.io',
    passwordHash: hash,
    role: 'employee',
  });

  assert.equal(await user.comparePassword('Secret@123'), true);
  assert.equal(await user.comparePassword('WrongPassword'), false);
});

test('User JSON transform strips passwordHash and exposes id', () => {
  const user = new User({
    name: 'Swarlaxmi Dhamale',
    email: 'swarlaxmi.dhamale@approvedesk.io',
    passwordHash: 'hashed-value',
    role: 'manager',
  });

  const json = user.toJSON();
  assert.ok(json.id);
  assert.equal(json.passwordHash, undefined);
  assert.equal(json._id, undefined);
  assert.equal(json.__v, undefined);
});

test('signToken encodes user id, role, and email', () => {
  const id = new mongoose.Types.ObjectId();
  const token = signToken({ _id: id, role: 'manager', email: 'mgr@approvedesk.io' });
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  assert.equal(decoded.sub, id.toString());
  assert.equal(decoded.role, 'manager');
  assert.equal(decoded.email, 'mgr@approvedesk.io');
});

test('Request model validates required fields, categories, and defaults', () => {
  const valid = new Request({
    requestNumber: 'APR-2001',
    title: 'Office supplies order',
    category: 'Office Supplies',
    description: 'Printer paper and whiteboard markers for team room.',
    amount: 5000,
    submittedBy: new mongoose.Types.ObjectId(),
  });

  assert.equal(valid.validateSync(), undefined);
  assert.equal(valid.status, 'pending');
  assert.equal(valid.currency, 'INR');
  assert.equal(valid.priority, 'medium');

  const invalid = new Request({
    requestNumber: 'APR-2002',
    title: 'Hi',
    category: 'Invalid Category',
    description: 'Short',
    amount: -50,
    submittedBy: new mongoose.Types.ObjectId(),
  });

  const err = invalid.validateSync();
  assert.ok(err);
  assert.ok(err.errors.title);
  assert.ok(err.errors.category);
  assert.ok(err.errors.description);
  assert.ok(err.errors.amount);
});

test('Request exports include expected categories and statuses', () => {
  assert.ok(REQUEST_CATEGORIES.includes('Office Supplies'));
  assert.deepEqual(REQUEST_STATUSES, ['pending', 'approved', 'rejected']);
});
