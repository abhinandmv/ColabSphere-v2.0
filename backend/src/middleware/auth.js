'use strict';

const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');
const { CLERK_JWKS_URL } = require('../config');
const User = require('../db/models/User');

const client = jwksClient({
  jwksUri: CLERK_JWKS_URL,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 10 * 60 * 1000, // 10 minutes
});

function getKey(header, callback) {
  client.getSigningKey(header.kid, (err, key) => {
    if (err) return callback(err);
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

/**
 * Verify a Clerk JWT token and return the decoded payload.
 * @param {string} token
 * @returns {Promise<object>} decoded payload
 */
function verifyToken(token) {
  return new Promise((resolve, reject) => {
    jwt.verify(token, getKey, { algorithms: ['RS256'] }, (err, decoded) => {
      if (err) return reject(err);
      resolve(decoded);
    });
  });
}

/**
 * Express middleware: verifies Clerk JWT, finds or creates User, attaches to req.user
 */
async function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: {
        message: 'Missing or invalid Authorization header',
        code: 'UNAUTHORIZED',
        details: {},
      },
    });
  }

  const token = authHeader.slice(7);

  let payload;
  try {
    payload = await verifyToken(token);
  } catch (err) {
    return res.status(401).json({
      error: {
        message: 'Could not validate credentials',
        code: 'UNAUTHORIZED',
        details: {},
      },
    });
  }

  const clerkUserId = payload.sub;
  if (!clerkUserId) {
    return res.status(401).json({
      error: {
        message: 'Token missing subject claim',
        code: 'UNAUTHORIZED',
        details: {},
      },
    });
  }

  try {
    let user = await User.findOne({ clerk_user_id: clerkUserId });
    if (!user) {
      // Auto-create stub profile on first sign-in
      const email =
        payload.email ||
        (payload.email_addresses &&
          payload.email_addresses[0] &&
          payload.email_addresses[0].email_address) ||
        '';
      const name =
        payload.name ||
        payload.first_name ||
        (email ? email.split('@')[0] : '') ||
        'User';

      user = new User({ clerk_user_id: clerkUserId, email, name });
      await user.save();
    }
    req.user = user;
    next();
  } catch (err) {
    console.error('Auth middleware DB error:', err);
    return res.status(500).json({
      error: { message: 'Internal server error', code: 'SERVER_ERROR', details: {} },
    });
  }
}

/**
 * WebSocket-compatible token verifier (used in ws upgrade handler).
 * @param {string} token
 * @returns {Promise<User>}
 */
async function verifyTokenAndGetUser(token) {
  const payload = await verifyToken(token);
  const clerkUserId = payload.sub;
  if (!clerkUserId) throw new Error('Token missing subject claim');

  let user = await User.findOne({ clerk_user_id: clerkUserId });
  if (!user) {
    const email =
      payload.email ||
      (payload.email_addresses &&
        payload.email_addresses[0] &&
        payload.email_addresses[0].email_address) ||
      '';
    const name =
      payload.name ||
      payload.first_name ||
      (email ? email.split('@')[0] : '') ||
      'User';
    user = new User({ clerk_user_id: clerkUserId, email, name });
    await user.save();
  }
  return user;
}

module.exports = { requireAuth, verifyTokenAndGetUser };
