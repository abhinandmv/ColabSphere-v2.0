'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Activity = require('../db/models/Activity');

const router = express.Router();

// GET /api/activity
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const offset = Math.max(0, parseInt(req.query.offset) || 0);

    const activities = await Activity.find({ user_id: req.user.id })
      .sort({ created_at: -1 })
      .skip(offset)
      .limit(limit);

    return res.json(
      activities.map((a) => ({
        id: a.id,
        activity_type: a.activity_type,
        type: a.activity_type,
        title: a.title,
        description: a.description,
        project_id: a.project_id,
        user_id: a.user_id,
        user_name: req.user.name,
        created_at: a.created_at,
      }))
    );
  } catch (err) {
    next(err);
  }
});

module.exports = router;
