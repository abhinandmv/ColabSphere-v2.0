'use strict';

const express = require('express');

const usersRouter = require('./users');
const projectsRouter = require('./projects');
const joinRequestsRouter = require('./joinRequests');
const teamRouter = require('./team');
const chatRouter = require('./chat');
const dashboardRouter = require('./dashboard');
const bookmarksRouter = require('./bookmarks');
const activityRouter = require('./activity');
const notificationsRouter = require('./notifications');
const leaderboardRouter = require('./leaderboard');
const filesRouter = require('./files');

const router = express.Router();

router.use('/users', usersRouter);
router.use('/projects', projectsRouter);
router.use('/join-requests', joinRequestsRouter);
router.use('/projects/:projectId/team', teamRouter);
router.use('/projects/:projectId/chat', chatRouter);
router.use('/dashboard', dashboardRouter);
router.use('/bookmarks', bookmarksRouter);
router.use('/activity', activityRouter);
router.use('/notifications', notificationsRouter);
router.use('/leaderboard', leaderboardRouter);

// Files router handles its own full paths under /api
router.use('/', filesRouter);

module.exports = router;
