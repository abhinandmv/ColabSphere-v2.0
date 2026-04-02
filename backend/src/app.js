'use strict';

require('dotenv').config();

const http = require('http');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const { WebSocketServer } = require('ws');
const url = require('url');

const { connectDB } = require('./db/connection');
const { CORS_ORIGINS, CORS_ORIGIN_REGEX, PORT, ENVIRONMENT } = require('./config');
const { errorHandler } = require('./middleware/errorHandler');
const apiRouter = require('./routes/index');
const { verifyTokenAndGetUser } = require('./middleware/auth');
const { addConnection, removeConnection } = require('./routes/chat');

// ── Express App ────────────────────────────────────────────────────────────────

const app = express();

// CORS
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g., curl, mobile apps)
    if (!origin) return callback(null, true);

    // Check explicit origins list
    if (CORS_ORIGINS.includes(origin)) return callback(null, true);

    // Check regex
    if (CORS_ORIGIN_REGEX && CORS_ORIGIN_REGEX.test(origin)) return callback(null, true);

    callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['*'],
};
app.use(cors(corsOptions));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting (disabled in test environment)
if (ENVIRONMENT !== 'test') {
  const limiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        message: 'Too many requests, please try again later.',
        code: 'RATE_LIMITED',
        details: {},
      },
    },
  });
  app.use(limiter);
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

// API routes
app.use('/api', apiRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: { message: 'Route not found', code: 'NOT_FOUND', details: {} },
  });
});

// Global error handler
app.use(errorHandler);

// ── HTTP Server ────────────────────────────────────────────────────────────────

const server = http.createServer(app);

// ── WebSocket Server ───────────────────────────────────────────────────────────

const wss = new WebSocketServer({ noServer: true });

/**
 * Parse project ID from WebSocket URL path.
 * Expected pattern: /api/projects/:projectId/chat/ws
 * or /:projectId/chat/ws (depending on upgrade path)
 */
function extractProjectId(pathname) {
  // Match /api/projects/<id>/chat/ws or /<id>/chat/ws
  const match = pathname.match(/\/projects\/([^/]+)\/chat\/ws/);
  return match ? match[1] : null;
}

server.on('upgrade', async (request, socket, head) => {
  const parsed = url.parse(request.url, true);
  const pathname = parsed.pathname || '';
  const token = parsed.query.token;

  const projectId = extractProjectId(pathname);
  if (!projectId) {
    socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
    socket.destroy();
    return;
  }

  if (!token) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
    return;
  }

  let user;
  try {
    user = await verifyTokenAndGetUser(token);
  } catch (err) {
    socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
    socket.destroy();
    return;
  }

  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request, projectId, user);
  });
});

wss.on('connection', (ws, request, projectId, user) => {
  addConnection(projectId, ws);

  // Keep connection alive by listening for pings / client messages
  ws.on('message', () => {
    // Clients may send keep-alive pings; just ignore them
  });

  ws.on('close', () => {
    removeConnection(projectId, ws);
  });

  ws.on('error', () => {
    removeConnection(projectId, ws);
  });
});

// ── Boot ───────────────────────────────────────────────────────────────────────

async function start() {
  await connectDB();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`ColabSphere Node.js server running on port ${PORT}`);
    console.log(`CORS origins: ${CORS_ORIGINS.join(', ')}`);
    console.log(`Environment: ${ENVIRONMENT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

module.exports = { app, server };
