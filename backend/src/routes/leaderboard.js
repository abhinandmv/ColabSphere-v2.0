'use strict';

const express = require('express');
const User = require('../db/models/User');
const XPEvent = require('../db/models/XPEvent');

const router = express.Router();

// GET /api/leaderboard?period=all|weekly|monthly&limit=50
router.get('/', async (req, res, next) => {
  try {
    const period = req.query.period || 'all';
    if (!['all', 'weekly', 'monthly'].includes(period)) {
      return res.status(400).json({
        error: {
          message: 'period must be one of: all, weekly, monthly',
          code: 'VALIDATION_ERROR',
          details: {},
        },
      });
    }

    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 50));

    if (period === 'all') {
      const users = await User.find().sort({ xp_points: -1 }).limit(limit);
      return res.json(
        users.map((u, idx) => ({
          rank: idx + 1,
          user_id: u.id,
          name: u.name,
          avatar: u.avatar,
          country: u.country,
          xp_points: u.xp_points,
          level: u.level,
        }))
      );
    }

    // Period-based: aggregate XPEvents
    const days = period === 'weekly' ? 7 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const events = await XPEvent.find({ created_at: { $gte: since } });

    if (events.length === 0) return res.json([]);

    const xpByUser = {};
    for (const event of events) {
      xpByUser[event.user_id] = (xpByUser[event.user_id] || 0) + event.points;
    }

    const sorted = Object.entries(xpByUser)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit);

    const entries = [];
    for (let i = 0; i < sorted.length; i++) {
      const [userId, xp] = sorted[i];
      const user = await User.findOne({ id: userId });
      if (user) {
        entries.push({
          rank: i + 1,
          user_id: user.id,
          name: user.name,
          avatar: user.avatar,
          country: user.country,
          xp_points: xp,
          level: user.level,
        });
      }
    }

    return res.json(entries);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
