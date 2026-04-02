'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const Project = require('../db/models/Project');
const ProjectBookmark = require('../db/models/ProjectBookmark');
const projectsRouter = require('./projects');
const buildProjectResponse = projectsRouter.buildProjectResponse;

const router = express.Router();

// POST /api/bookmarks/:projectId
router.post('/:projectId', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const existing = await ProjectBookmark.findOne({
      user_id: req.user.id,
      project_id: req.params.projectId,
    });
    if (existing) {
      return res.status(400).json({
        error: { message: 'Project already bookmarked', code: 'CONFLICT', details: {} },
      });
    }

    const bookmark = new ProjectBookmark({
      user_id: req.user.id,
      project_id: req.params.projectId,
    });
    await bookmark.save();

    return res.status(201).json({ message: 'Project bookmarked successfully' });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/bookmarks/:projectId
router.delete('/:projectId', requireAuth, async (req, res, next) => {
  try {
    const bookmark = await ProjectBookmark.findOne({
      user_id: req.user.id,
      project_id: req.params.projectId,
    });
    if (!bookmark) {
      return res.status(404).json({
        error: { message: 'Bookmark not found', code: 'NOT_FOUND', details: {} },
      });
    }
    await ProjectBookmark.deleteOne({ _id: bookmark._id });
    return res.json({ message: 'Bookmark removed successfully' });
  } catch (err) {
    next(err);
  }
});

// GET /api/bookmarks
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const bookmarks = await ProjectBookmark.find({ user_id: req.user.id });
    const projectIds = bookmarks.map((b) => b.project_id);
    const projects = await Project.find({ id: { $in: projectIds } });
    const responses = await Promise.all(projects.map(buildProjectResponse));
    return res.json(responses);
  } catch (err) {
    next(err);
  }
});

// GET /api/bookmarks/check/:projectId
router.get('/check/:projectId', requireAuth, async (req, res, next) => {
  try {
    const bookmark = await ProjectBookmark.findOne({
      user_id: req.user.id,
      project_id: req.params.projectId,
    });
    return res.json({ is_bookmarked: bookmark !== null });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
