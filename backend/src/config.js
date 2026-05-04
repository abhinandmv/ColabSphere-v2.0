'use strict';

require('dotenv').config();

const MONGODB_URL = process.env.MONGODB_URL;
if (!MONGODB_URL) {
  console.error('FATAL: MONGODB_URL is not set');
  process.exit(1);
}

const CLERK_JWKS_URL = process.env.CLERK_JWKS_URL;
if (!CLERK_JWKS_URL) {
  console.error('FATAL: CLERK_JWKS_URL is not set');
  process.exit(1);
}

const CORS_ORIGINS_RAW = process.env.CORS_ORIGINS || 'http://localhost:3000';
const CORS_ORIGINS = CORS_ORIGINS_RAW.split(',').map((s) => s.trim()).filter(Boolean);

const CORS_ORIGIN_REGEX = process.env.CORS_ORIGIN_REGEX
  ? new RegExp(process.env.CORS_ORIGIN_REGEX)
  : /^https?:\/\/(localhost|127\.0\.0\.1)(:[0-9]+)?$/;

const PORT = parseInt(process.env.PORT || '8000', 10);
const ENVIRONMENT = process.env.ENVIRONMENT || 'development';

module.exports = {
  MONGODB_URL,
  CLERK_JWKS_URL,
  CORS_ORIGINS,
  CORS_ORIGIN_REGEX,
  PORT,
  ENVIRONMENT,
};
