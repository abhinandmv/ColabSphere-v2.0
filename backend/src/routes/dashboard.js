'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Project = require('../db/models/Project');
const TeamMember = require('../db/models/TeamMember');
const JoinRequest = require('../db/models/JoinRequest');
const projectsRouter = require('./projects');
const buildProjectResponse = projectsRouter.buildProjectResponse;

const router = express.Router();

// GET /api/dashboard/owned-projects
router.get('/owned-projects', requireAuth, async (req, res, next) => {
  try {
    const projects = await Project.find({ owner_id: req.user.id });
    const responses = await Promise.all(projects.map(buildProjectResponse));
    return res.json(responses);
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/joined-projects
router.get('/joined-projects', requireAuth, async (req, res, next) => {
  try {
    const memberships = await TeamMember.find({ user_id: req.user.id });
    const projectIds = memberships.map((m) => m.project_id);
    const projects = await Project.find({
      id: { $in: projectIds },
      owner_id: { $ne: req.user.id },
    });
    const responses = await Promise.all(projects.map(buildProjectResponse));
    return res.json(responses);
  } catch (err) {
    next(err);
  }
});

// GET /api/dashboard/pending-counts
router.get('/pending-counts', requireAuth, async (req, res, next) => {
  try {
    const owned = await Project.find({ owner_id: req.user.id });
    const counts = {};
    await Promise.all(
      owned.map(async (project) => {
        const count = await JoinRequest.countDocuments({
          project_id: project.id,
          status: 'pending',
        });
        counts[project.id] = count;
      })
    );
    return res.json({ counts });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
