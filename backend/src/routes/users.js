'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const { awardXP } = require('../utils/xp');

const router = express.Router();

// GET /api/users/me
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const u = req.user;
    return res.json({
      id: u.id,
      clerk_user_id: u.clerk_user_id,
      email: u.email,
      name: u.name,
      avatar: u.avatar,
      country: u.country,
      timezone: u.timezone,
      skills: u.skills,
      interests: u.interests,
      bio: u.bio,
      github: u.github,
      linkedin: u.linkedin,
      onboarding_completed: u.onboarding_completed,
      xp_points: u.xp_points,
      level: u.level,
      created_at: u.created_at,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me
router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const user = req.user;
    const allowedFields = [
      'name', 'avatar', 'bio', 'skills', 'interests', 'github', 'linkedin',
      'onboarding_completed', 'country', 'timezone',
    ];

    const wasOnboarded = user.onboarding_completed;

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    if (!wasOnboarded && user.onboarding_completed) {
      await awardXP(user, 'onboarding_completed', 'Completed profile onboarding');
    } else {
      await user.save();
    }

    return res.json({
      id: user.id,
      clerk_user_id: user.clerk_user_id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      country: user.country,
      timezone: user.timezone,
      skills: user.skills,
      interests: user.interests,
      bio: user.bio,
      github: user.github,
      linkedin: user.linkedin,
      onboarding_completed: user.onboarding_completed,
      xp_points: user.xp_points,
      level: user.level,
      created_at: user.created_at,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:userId
router.get('/:userId', async (req, res, next) => {
  try {
    const user = await User.findOne({ id: req.params.userId });
    if (!user) {
      return res.status(404).json({
        error: { message: 'User not found', code: 'NOT_FOUND', details: {} },
      });
    }
    return res.json({
      id: user.id,
      name: user.name,
      avatar: user.avatar,
      country: user.country,
      skills: user.skills,
      bio: user.bio,
      github: user.github,
      linkedin: user.linkedin,
      xp_points: user.xp_points,
      level: user.level,
      created_at: user.created_at,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
