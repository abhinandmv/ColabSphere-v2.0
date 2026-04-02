'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Notification = require('../db/models/Notification');

const router = express.Router();

// GET /api/notifications
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit) || 50));
    const notifications = await Notification.find({ user_id: req.user.id })
      .sort({ created_at: -1 })
      .limit(limit);

    return res.json(
      notifications.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        body: n.body,
        is_read: n.is_read,
        related_id: n.related_id,
        created_at: n.created_at,
      }))
    );
  } catch (err) {
    next(err);
  }
});

// GET /api/notifications/unread-count
router.get('/unread-count', requireAuth, async (req, res, next) => {
  try {
    const count = await Notification.countDocuments({
      user_id: req.user.id,
      is_read: false,
    });
    return res.json({ count });
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/read-all  (must be before /:notificationId)
router.put('/read-all', requireAuth, async (req, res, next) => {
  try {
    const result = await Notification.updateMany(
      { user_id: req.user.id, is_read: false },
      { $set: { is_read: true } }
    );
    return res.json({ message: `Marked ${result.modifiedCount} notifications as read` });
  } catch (err) {
    next(err);
  }
});

// PUT /api/notifications/:notificationId/read
router.put('/:notificationId/read', requireAuth, async (req, res, next) => {
  try {
    const notification = await Notification.findOne({ id: req.params.notificationId });
    if (!notification) {
      return res.status(404).json({
        error: { message: 'Notification not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (notification.user_id !== req.user.id) {
      return res.status(403).json({
        error: { message: 'Not your notification', code: 'FORBIDDEN', details: {} },
      });
    }
    notification.is_read = true;
    await notification.save();
    return res.json({ message: 'Marked as read' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
