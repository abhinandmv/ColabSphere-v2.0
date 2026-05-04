'use strict';

const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const Project = require('../db/models/Project');
const TeamMember = require('../db/models/TeamMember');
const JoinRequest = require('../db/models/JoinRequest');
const Activity = require('../db/models/Activity');
const Notification = require('../db/models/Notification');
const { awardXP } = require('../utils/xp');

const router = express.Router();

// ── Helpers ────────────────────────────────────────────────────────────────────

async function buildProjectResponse(project) {
  const owner = await User.findOne({ id: project.owner_id });
  return {
    id: project.id,
    title: project.title,
    description: project.description,
    owner_id: project.owner_id,
    owner: {
      id: owner ? owner.id : project.owner_id,
      name: owner ? owner.name : 'Unknown',
      avatar: owner ? owner.avatar : null,
      country: owner ? owner.country : '',
    },
    tech_stack: project.tech_stack,
    roles_needed: project.roles_needed,
    difficulty: project.difficulty,
    duration: project.duration,
    max_team_size: project.max_team_size,
    team_size: project.team_size,
    status: project.status,
    is_beginner_friendly: project.is_beginner_friendly,
    github_url: project.github_url,
    figma_url: project.figma_url,
    docs_url: project.docs_url,
    notion_url: project.notion_url,
    linear_url: project.linear_url,
    vercel_url: project.vercel_url,
    trello_url: project.trello_url,
    slack_url: project.slack_url,
    discord_url: project.discord_url,
    jira_url: project.jira_url,
    custom_links: project.custom_links || [],
    deletion_requested_by: project.deletion_requested_by,
    deletion_votes: project.deletion_votes,
    created_at: project.created_at,
  };
}

// ── Routes ─────────────────────────────────────────────────────────────────────

// GET /api/projects
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const { difficulty, status, search } = req.query;
    const techStack = req.query.tech_stack
      ? Array.isArray(req.query.tech_stack)
        ? req.query.tech_stack
        : [req.query.tech_stack]
      : null;

    const filter = {};
    if (difficulty) filter.difficulty = difficulty;
    if (status) filter.status = status;
    if (techStack && techStack.length > 0) filter.tech_stack = { $all: techStack };
    if (search) {
      const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { title: { $regex: escapedSearch, $options: 'i' } },
        { description: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const total = await Project.countDocuments(filter);
    const projects = await Project.find(filter)
      .sort({ created_at: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const responses = await Promise.all(projects.map(buildProjectResponse));

    return res.json({
      projects: responses,
      total,
      page,
      total_pages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:projectId
router.get('/:projectId', async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    return res.json(await buildProjectResponse(project));
  } catch (err) {
    next(err);
  }
});

// POST /api/projects
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const {
      title, description, tech_stack, roles_needed, difficulty, duration,
      max_team_size, is_beginner_friendly, github_url, figma_url, docs_url,
      notion_url, linear_url, vercel_url, trello_url, slack_url, discord_url,
      jira_url, custom_links,
    } = req.body;

    if (!title) {
      return res.status(400).json({
        error: { message: 'title is required', code: 'VALIDATION_ERROR', details: {} },
      });
    }

    const project = new Project({
      title,
      description: description || '',
      owner_id: req.user.id,
      tech_stack: tech_stack || [],
      roles_needed: roles_needed || [],
      difficulty: difficulty || 'beginner',
      duration: duration || '',
      max_team_size: max_team_size || 5,
      is_beginner_friendly: is_beginner_friendly || false,
      github_url: github_url || null,
      figma_url: figma_url || null,
      docs_url: docs_url || null,
      notion_url: notion_url || null,
      linear_url: linear_url || null,
      vercel_url: vercel_url || null,
      trello_url: trello_url || null,
      slack_url: slack_url || null,
      discord_url: discord_url || null,
      jira_url: jira_url || null,
      custom_links: custom_links || [],
    });
    await project.save();

    const member = new TeamMember({
      user_id: req.user.id,
      project_id: project.id,
      role: 'Owner',
    });
    await member.save();

    const activity = new Activity({
      user_id: req.user.id,
      project_id: project.id,
      activity_type: 'project_created',
      title: 'Project created',
      description: `${req.user.name} created '${project.title}'`,
    });
    await activity.save();

    await awardXP(req.user, 'project_created', `Created project '${project.title}'`);

    return res.status(201).json(await buildProjectResponse(project));
  } catch (err) {
    next(err);
  }
});

// PUT /api/projects/:projectId
router.put('/:projectId', requireAuth, async (req, res, next) => {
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
          message: 'Only the project owner can update this project',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    const wasOpen = project.status === 'open';
    const updatableFields = [
      'title', 'description', 'tech_stack', 'roles_needed', 'difficulty',
      'duration', 'max_team_size', 'is_beginner_friendly', 'status',
      'github_url', 'figma_url', 'docs_url', 'notion_url', 'linear_url',
      'vercel_url', 'trello_url', 'slack_url', 'discord_url', 'jira_url',
      'custom_links',
    ];

    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }
    await project.save();

    if (wasOpen && project.status === 'closed') {
      await awardXP(req.user, 'project_completed', `Completed project '${project.title}'`);

      const members = await TeamMember.find({ project_id: req.params.projectId });
      for (const m of members) {
        if (m.user_id !== req.user.id) {
          const notif = new Notification({
            user_id: m.user_id,
            type: 'project_closed',
            title: 'Project completed 🎉',
            body: `'${project.title}' has been marked as completed.`,
            related_id: project.id,
          });
          await notif.save();
        }
      }
    }

    return res.json(await buildProjectResponse(project));
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:projectId/deletion-request
router.post('/:projectId/deletion-request', requireAuth, async (req, res, next) => {
  try {
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (project.owner_id !== req.user.id) {
      return res.status(403).json({
        error: { message: 'Only the owner can request deletion', code: 'FORBIDDEN', details: {} },
      });
    }
    if (project.deletion_requested_by) {
      return res.status(409).json({
        error: { message: 'Deletion already requested', code: 'CONFLICT', details: {} },
      });
    }

    const members = await TeamMember.find({ project_id: req.params.projectId });

    if (members.length <= 1) {
      // Owner is the only member — delete immediately
      await TeamMember.deleteMany({ project_id: req.params.projectId });
      await JoinRequest.deleteMany({ project_id: req.params.projectId });
      await Activity.deleteMany({ project_id: req.params.projectId });
      await Notification.deleteMany({ related_id: req.params.projectId });
      await Project.deleteOne({ id: req.params.projectId });
      return res.json({ message: 'Project deleted', deleted: true });
    }

    project.deletion_requested_by = req.user.id;
    project.deletion_votes = [req.user.id]; // owner auto-approves
    await project.save();

    for (const m of members) {
      if (m.user_id !== req.user.id) {
        const notif = new Notification({
          user_id: m.user_id,
          type: 'deletion_requested',
          title: 'Project deletion requested',
          body: `'${project.title}' owner has requested to delete this project. Your vote is required.`,
          related_id: req.params.projectId,
        });
        await notif.save();
      }
    }

    return res.json({ message: 'Deletion request sent to all team members', deleted: false });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:projectId/deletion-vote?approve=true|false
router.post('/:projectId/deletion-vote', requireAuth, async (req, res, next) => {
  try {
    const approve = req.query.approve === 'true';
    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (!project.deletion_requested_by) {
      return res.status(400).json({
        error: { message: 'No deletion request pending', code: 'VALIDATION_ERROR', details: {} },
      });
    }

    const member = await TeamMember.findOne({
      project_id: req.params.projectId,
      user_id: req.user.id,
    });
    if (!member) {
      return res.status(403).json({
        error: {
          message: 'You are not a member of this project',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    if (!approve) {
      project.deletion_requested_by = null;
      project.deletion_votes = [];
      await project.save();

      const notif = new Notification({
        user_id: project.owner_id,
        type: 'deletion_rejected',
        title: 'Deletion request rejected',
        body: `${req.user.name} rejected the deletion of '${project.title}'.`,
        related_id: req.params.projectId,
      });
      await notif.save();

      return res.json({ message: 'Deletion request cancelled' });
    }

    if (!project.deletion_votes.includes(req.user.id)) {
      project.deletion_votes.push(req.user.id);
      await project.save();
    }

    const allMembers = await TeamMember.find({ project_id: req.params.projectId });
    const totalMembers = allMembers.length;
    const approvedCount = project.deletion_votes.length;

    if (approvedCount >= totalMembers) {
      await TeamMember.deleteMany({ project_id: req.params.projectId });
      await JoinRequest.deleteMany({ project_id: req.params.projectId });
      await Activity.deleteMany({ project_id: req.params.projectId });
      await Notification.deleteMany({ related_id: req.params.projectId });
      await Project.deleteOne({ id: req.params.projectId });
      return res.json({ message: 'Project deleted', deleted: true });
    }

    return res.json({
      message: `Vote recorded (${approvedCount}/${totalMembers} approved)`,
      deleted: false,
      approved_count: approvedCount,
      total_members: totalMembers,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/projects/:projectId/deletion-request
router.delete('/:projectId/deletion-request', requireAuth, async (req, res, next) => {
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
          message: 'Only the owner can cancel the deletion request',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }
    project.deletion_requested_by = null;
    project.deletion_votes = [];
    await project.save();
    return res.json({ message: 'Deletion request cancelled' });
  } catch (err) {
    next(err);
  }
});

// POST /api/projects/:projectId/join-requests
router.post('/:projectId/join-requests', requireAuth, async (req, res, next) => {
  try {
    const { role, message } = req.body;
    if (!role) {
      return res.status(400).json({
        error: { message: 'role is required', code: 'VALIDATION_ERROR', details: {} },
      });
    }

    const project = await Project.findOne({ id: req.params.projectId });
    if (!project) {
      return res.status(404).json({
        error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
      });
    }
    if (project.status !== 'open') {
      return res.status(400).json({
        error: {
          message: 'This project is not accepting new members',
          code: 'VALIDATION_ERROR',
          details: {},
        },
      });
    }
    if (project.owner_id === req.user.id) {
      return res.status(400).json({
        error: {
          message: 'You cannot join your own project',
          code: 'VALIDATION_ERROR',
          details: {},
        },
      });
    }

    const existingMember = await TeamMember.findOne({
      project_id: req.params.projectId,
      user_id: req.user.id,
    });
    if (existingMember) {
      return res.status(409).json({
        error: {
          message: 'You are already a member of this project',
          code: 'CONFLICT',
          details: {},
        },
      });
    }

    const existingRequest = await JoinRequest.findOne({
      project_id: req.params.projectId,
      user_id: req.user.id,
      status: 'pending',
    });
    if (existingRequest) {
      return res.status(409).json({
        error: {
          message: 'You already have a pending request for this project',
          code: 'CONFLICT',
          details: {},
        },
      });
    }

    const joinRequest = new JoinRequest({
      user_id: req.user.id,
      project_id: req.params.projectId,
      role,
      message: message || '',
    });
    await joinRequest.save();

    const notif = new Notification({
      user_id: project.owner_id,
      type: 'join_request_received',
      title: 'New join request',
      body: `${req.user.name} wants to join '${project.title}' as ${role}.`,
      related_id: req.params.projectId,
    });
    await notif.save();

    return res.status(201).json({
      message: 'Join request submitted successfully',
      id: joinRequest.id,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/projects/:projectId/join-requests
router.get('/:projectId/join-requests', requireAuth, async (req, res, next) => {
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
          message: 'Only the project owner can view join requests',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    const requests = await JoinRequest.find({ project_id: req.params.projectId });
    const result = await Promise.all(
      requests.map(async (req_item) => {
        const user = await User.findOne({ id: req_item.user_id });
        return {
          id: req_item.id,
          project_id: req_item.project_id,
          user_id: req_item.user_id,
          role: req_item.role,
          message: req_item.message,
          status: req_item.status,
          created_at: req_item.created_at,
          user: {
            id: user ? user.id : req_item.user_id,
            name: user ? user.name : 'Unknown',
            avatar: user ? user.avatar : null,
            country: user ? user.country : '',
            skills: user ? user.skills : [],
            bio: user ? user.bio : '',
          },
        };
      })
    );

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

router.buildProjectResponse = buildProjectResponse;
module.exports = router;
