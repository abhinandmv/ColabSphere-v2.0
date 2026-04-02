'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const Project = require('../db/models/Project');
const TeamMember = require('../db/models/TeamMember');
const ChatMessage = require('../db/models/ChatMessage');
const { awardXP } = require('../utils/xp');

const router = express.Router({ mergeParams: true });

// Map of projectId -> Set of WebSocket clients
// This is shared via module export so app.js can set it up
const projectConnections = new Map();

/**
 * Broadcast a message object to all connected WebSocket clients for a project.
 * @param {string} projectId
 * @param {object} payload
 */
function broadcastToProject(projectId, payload) {
  const clients = projectConnections.get(projectId);
  if (!clients) return;
  const data = JSON.stringify(payload);
  for (const ws of clients) {
    try {
      if (ws.readyState === 1 /* OPEN */) {
        ws.send(data);
      }
    } catch (e) {
      // ignore send errors for individual clients
    }
  }
}

/**
 * Register a WebSocket connection for a project.
 * @param {string} projectId
 * @param {object} ws - WebSocket instance
 */
function addConnection(projectId, ws) {
  if (!projectConnections.has(projectId)) {
    projectConnections.set(projectId, new Set());
  }
  projectConnections.get(projectId).add(ws);
}

/**
 * Remove a WebSocket connection for a project.
 * @param {string} projectId
 * @param {object} ws
 */
function removeConnection(projectId, ws) {
  const clients = projectConnections.get(projectId);
  if (clients) {
    clients.delete(ws);
    if (clients.size === 0) projectConnections.delete(projectId);
  }
}

// GET /api/projects/:projectId/chat
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const member = await TeamMember.findOne({
      project_id: req.params.projectId,
      user_id: req.user.id,
    });
    if (!member) {
      return res.status(403).json({
        error: { message: 'Only team members can view chat', code: 'FORBIDDEN', details: {} },
      });
    }

    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 50));
    const beforeId = req.query.before;

    const queryFilter = { project_id: req.params.projectId };
    if (beforeId) {
      const cursorMsg = await ChatMessage.findOne({ id: beforeId });
      if (cursorMsg) {
        queryFilter.created_at = { $lt: cursorMsg.created_at };
      }
    }

    const messages = await ChatMessage.find(queryFilter)
      .sort({ created_at: -1 })
      .limit(limit);

    messages.reverse(); // chronological order

    const result = await Promise.all(
      messages.map(async (msg) => {
        const sender = await User.findOne({ id: msg.user_id });
        return {
          id: msg.id,
          project_id: msg.project_id,
          user_id: msg.user_id,
          content: msg.content,
          created_at: msg.created_at,
          user: {
            id: sender ? sender.id : msg.user_id,
            name: sender ? sender.name : 'Unknown',
            avatar: sender ? sender.avatar : null,
          },
        };
      })
    );

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:projectId/chat
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({
        error: { message: 'content is required', code: 'VALIDATION_ERROR', details: {} },
      });
    }

    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const member = await TeamMember.findOne({
      project_id: req.params.projectId,
      user_id: req.user.id,
    });
    if (!member) {
      return res.status(403).json({
        error: {
          message: 'Only team members can send messages',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    const msg = new ChatMessage({
      project_id: req.params.projectId,
      user_id: req.user.id,
      content: content.trim(),
    });
    await msg.save();

    // XP milestone: every 10 messages sent by this user across all projects
    const msgCount = await ChatMessage.countDocuments({ user_id: req.user.id });
    if (msgCount % 10 === 0) {
      await awardXP(req.user, 'message_milestone_10', `Sent ${msgCount} messages`);
    }

    const payload = {
      id: msg.id,
      project_id: msg.project_id,
      user_id: msg.user_id,
      content: msg.content,
      created_at: msg.created_at,
      user: {
        id: req.user.id,
        name: req.user.name,
        avatar: req.user.avatar,
      },
    };

    broadcastToProject(req.params.projectId, payload);

    return res.json(payload);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
module.exports.addConnection = addConnection;
module.exports.removeConnection = removeConnection;
module.exports.broadcastToProject = broadcastToProject;
