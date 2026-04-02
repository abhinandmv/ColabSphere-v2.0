'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const Project = require('../db/models/Project');
const TeamMember = require('../db/models/TeamMember');
const Notification = require('../db/models/Notification');

const router = express.Router({ mergeParams: true });

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

// GET /api/projects/:projectId/team
router.get('/', async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const members = await TeamMember.find({ project_id: req.params.projectId });
    const result = await Promise.all(
      members.map(async (m) => {
        const user = await User.findOne({ id: m.user_id });
        return {
          user_id: m.user_id,
          project_id: m.project_id,
          role: m.role,
          joined_at: m.joined_at,
          user: {
            id: user ? user.id : m.user_id,
            name: user ? user.name : 'Unknown',
            avatar: user ? user.avatar : null,
            country: user ? user.country : '',
            skills: user ? user.skills : [],
            bio: user ? user.bio : '',
            github: user ? user.github : null,
            linkedin: user ? user.linkedin : null,
            xp_points: user ? user.xp_points : 0,
            level: user ? user.level : 'Rookie',
          },
        };
      })
    );

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:projectId/team/:userId
router.delete('/:userId', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        error: {
          message: 'Only the project owner can remove team members',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    const member = await TeamMember.findOne({
      project_id: req.params.projectId,
      user_id: req.params.userId,
    });
    if (!member) {
      return res.status(404).json({
        error: { message: 'Team member not found', code: 'NOT_FOUND', details: {} },
      });
    }

    // Cannot remove a non-Owner member who joined less than 3 days ago
    const memberAge = Date.now() - new Date(member.joined_at).getTime();
    if (member.role !== 'Owner' && memberAge > THREE_DAYS_MS) {
      return res.status(403).json({
        error: {
          message: 'Members can only be removed within 3 days of joining',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    await TeamMember.deleteOne({ _id: member._id });

    project.team_size = Math.max(1, project.team_size - 1);
    await project.save();

    const notif = new Notification({
      user_id: req.params.userId,
      type: 'removed_from_team',
      title: 'Removed from project',
      body: `You have been removed from '${project.title}'.`,
      related_id: req.params.projectId,
    });
    await notif.save();

    return res.json({ message: 'Team member removed successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
