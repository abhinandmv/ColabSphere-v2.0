'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const Project = require('../db/models/Project');
const JoinRequest = require('../db/models/JoinRequest');
const TeamMember = require('../db/models/TeamMember');
const Notification = require('../db/models/Notification');
const Activity = require('../db/models/Activity');
const { awardXP } = require('../utils/xp');

const router = express.Router();

// GET /api/join-requests/my-requests
router.get('/my-requests', requireAuth, async (req, res, next) => {
  try {
    const requests = await JoinRequest.find({ user_id: req.user.id });
    const result = await Promise.all(
      requests.map(async (r) => {
        const project = await Project.findOne({ id: r.project_id });
        return {
          id: r.id,
          project_id: r.project_id,
          project_title: project ? project.title : '',
          role: r.role,
          message: r.message,
          status: r.status,
          created_at: r.created_at,
        };
      })
    );
    return res.json(result);
  } catch (err) {
    next(err);
  }
});

// PUT /api/join-requests/:requestId/accept
router.put('/:requestId/accept', requireAuth, async (req, res, next) => {
  try {
    const joinRequest = await JoinRequest.findOne({ id: req.params.requestId });
    if (!joinRequest) {
      return res.status(404).json({
        error: { message: 'Join request not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const project = await Project.findOne({ id: joinRequest.project_id });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        error: {
          message: 'Only the project owner can accept join requests',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    joinRequest.status = 'accepted';
    await joinRequest.save();

    const member = new TeamMember({
      user_id: joinRequest.user_id,
      project_id: joinRequest.project_id,
      role: joinRequest.role,
    });
    await member.save();

    project.team_size += 1;
    if (project.team_size >= project.max_team_size) {
      project.status = 'closed';
    }
    await project.save();

    const applicant = await User.findOne({ id: joinRequest.user_id });

    const activity = new Activity({
      user_id: joinRequest.user_id,
      project_id: project.id,
      activity_type: 'user_joined',
      title: 'Joined a project',
      description: `${applicant ? applicant.name : 'User'} joined '${project.title}' as ${joinRequest.role}`,
    });
    await activity.save();

    if (applicant) {
      await awardXP(applicant, 'joined_team', `Joined '${project.title}'`);
    }
    await awardXP(
      req.user,
      'accepted_request',
      `Accepted ${applicant ? applicant.name : 'a user'} into '${project.title}'`
    );

    const notif = new Notification({
      user_id: joinRequest.user_id,
      type: 'join_request_accepted',
      title: 'Join request accepted! 🎉',
      body: `You've been accepted into '${project.title}' as ${joinRequest.role}.`,
      related_id: project.id,
    });
    await notif.save();

    return res.json({ message: 'Join request accepted', request_id: joinRequest.id });
  } catch (err) {
    next(err);
  }
});

// PUT /api/join-requests/:requestId/reject
router.put('/:requestId/reject', requireAuth, async (req, res, next) => {
  try {
    const joinRequest = await JoinRequest.findOne({ id: req.params.requestId });
    if (!joinRequest) {
      return res.status(404).json({
        error: { message: 'Join request not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const project = await Project.findOne({ id: joinRequest.project_id });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        error: {
          message: 'Only the project owner can reject join requests',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    joinRequest.status = 'rejected';
    await joinRequest.save();

    const notif = new Notification({
      user_id: joinRequest.user_id,
      type: 'join_request_rejected',
      title: 'Join request declined',
      body: `Your request to join '${project.title}' was not accepted this time.`,
      related_id: project.id,
    });
    await notif.save();

    return res.json({ message: 'Join request rejected', request_id: joinRequest.id });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
