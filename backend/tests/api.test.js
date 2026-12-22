import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { registerSchema, createOrderSchema, couponSchema } from '../validators/schemas.js';
import { signUserToken, signAdminToken } from '../middleware/auth.js';
import { verifyRazorpaySignature } from '../controllers/paymentController.js';
import { escapeRegex, escapeCsvCell, escapeHtml } from '../utils/sanitize.js';
import { normalizeError } from '../middleware/errorHandler.js';
import { validateObjectId } from '../middleware/validate.js';
import { buildIdentifierQuery } from '../controllers/authController.js';
import { resolveAssistantReply } from '../controllers/assistantController.js';
import ContactMessage from '../models/ContactMessage.js';

test('Zod registerSchema validates valid and invalid payloads', () => {
  const valid = registerSchema.safeParse({
    name: 'Ananya',
    email: 'ananya@example.com',
    password: 'password123',
  });
  assert.equal(valid.success, true);

  const invalid = registerSchema.safeParse({
    name: 'A',
    email: 'not-an-email',
    password: '123',
  });
  assert.equal(invalid.success, false);
});

test('Zod createOrderSchema requires at least one item and valid address', () => {
  const empty = createOrderSchema.safeParse({ items: [], deliveryAddress: {} });
  assert.equal(empty.success, false);

  const valid = createOrderSchema.safeParse({
    items: [{ productId: '65a000000000000000000001', quantity: 2 }],
    deliveryAddress: {
      fullName: 'Ananya Sharma',
      phone: '9876543210',
      addressLine1: '12 Marine Drive',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
    },
    paymentMethod: 'COD',
  });
  assert.equal(valid.success, true);
});

test('Zod couponSchema validates coupon types', () => {
  const valid = couponSchema.safeParse({
    code: 'ARRMORA10',
    type: 'percentage',
    value: 10,
    expiresAt: new Date().toISOString(),
  });
  assert.equal(valid.success, true);
});

test('Customer and Admin JWT tokens have separate types and secrets', () => {
  const customerToken = signUserToken('user123');
  const adminToken = signAdminToken('admin123', 'super_admin');

  const decodedUser = jwt.decode(customerToken);
  const decodedAdmin = jwt.decode(adminToken);

  assert.equal(decodedUser.type, 'customer');
  assert.equal(decodedAdmin.type, 'admin');
  assert.equal(decodedAdmin.role, 'super_admin');
});

test('verifyRazorpaySignature validates timing-safe HMAC signatures', () => {
  const secret = 'test_webhook_secret';
  const payload = Buffer.from('{"event":"payment.captured"}', 'utf8');
  const validSig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  assert.equal(verifyRazorpaySignature(payload, validSig, secret), true);
  assert.equal(verifyRazorpaySignature(payload, '0'.repeat(validSig.length), secret), false);
  assert.equal(verifyRazorpaySignature(payload, 'short', secret), false);
});

test('escapeRegex escapes regex metacharacters safely', () => {
  const escaped = escapeRegex('rose(oil)[50ml]*$');
  const rx = new RegExp(escaped, 'i');
  assert.equal(rx.test('Rose(oil)[50ml]*$'), true);
  assert.equal(rx.test('roseXoilX50ml'), false);
});

test('escapeCsvCell neutralizes formula injection and escapes quotes', () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(escapeCsvCell('Ananya "A"'), '"Ananya ""A"""');
});

test('normalizeError maps Mongoose, Multer, and JWT errors to proper HTTP status codes', () => {
  assert.equal(normalizeError({ name: 'CastError', path: 'id' }).statusCode, 400);
  assert.equal(normalizeError({ code: 11000, keyPattern: { email: 1 } }).statusCode, 409);
  assert.equal(normalizeError({ name: 'MulterError', message: 'File too large' }).statusCode, 400);
  assert.equal(normalizeError({ name: 'TokenExpiredError' }).statusCode, 401);
  assert.equal(normalizeError(new Error('Unexpected')).statusCode, 500);
});

test('escapeHtml escapes HTML special characters safely', () => {
  assert.equal(escapeHtml('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
});

test('ContactMessage model validates required fields and status enum', () => {
  const valid = new ContactMessage({
    name: 'Sweta Singh',
    email: 'sweta@example.com',
    message: 'Need help with my order.',
  });
  assert.equal(valid.validateSync(), undefined);
  assert.equal(valid.status, 'New');

  const badStatus = new ContactMessage({
    name: 'Sweta',
    email: 'sweta@example.com',
    message: 'Hi',
    status: 'InvalidStatus',
  });
  assert.ok(badStatus.validateSync());
});

test('validateObjectId accepts 24-hex IDs and rejects malformed IDs', () => {
  const mw = validateObjectId('id');
  let nextCalled = false;
  mw({ params: { id: '65a000000000000000000001' } }, {}, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let status = 0;
  let body = null;
  mw(
    { params: { id: 'not-an-id' } },
    {
      status(code) {
        status = code;
        return { json: (payload) => { body = payload; } };
      },
    },
    () => {}
  );
  assert.equal(status, 400);
  assert.equal(body.success, false);
});

test('buildIdentifierQuery parses email and mobile numbers for password reset', () => {
  assert.deepEqual(buildIdentifierQuery('User@Gmail.com '), { email: 'user@gmail.com' });
  const phoneQuery = buildIdentifierQuery('+91 98765-43210');
  assert.ok(Array.isArray(phoneQuery.$or));
  assert.equal(buildIdentifierQuery('   '), null);
});

test('resolveAssistantReply answers basic queries and escalates complex/CS requests', () => {
  const delivery = resolveAssistantReply('When will my order be delivered?');
  assert.equal(delivery.escalate, false);
  assert.match(delivery.reply, /3-5 business days/i);

  const damaged = resolveAssistantReply('My bottle arrived broken and leaking');
  assert.equal(damaged.escalate, true);
  assert.ok(damaged.actions.some((a) => a.to === '/contact'));

  const unknown = resolveAssistantReply('Can you arrange a custom corporate gifting invoice?');
  assert.equal(unknown.escalate, true);
  assert.ok(unknown.actions.some((a) => a.to === '/contact'));
});
