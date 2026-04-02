'use strict';

const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const { requireAuth } = require('../middleware/auth');
const User = require('../db/models/User');
const Project = require('../db/models/Project');
const TeamMember = require('../db/models/TeamMember');
const ProjectFile = require('../db/models/ProjectFile');
const Activity = require('../db/models/Activity');
const { awardXP } = require('../utils/xp');

const UPLOAD_DIR = path.resolve('uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const { v4: uuidv4 } = require('uuid');
    const ext = path.extname(file.originalname || '');
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// ── Upload file ────────────────────────────────────────────────────────────────
// POST /api/projects/:projectId/files
// This router is mounted at /api — so paths here are relative to /api
const projectFilesRouter = express.Router({ mergeParams: true });

projectFilesRouter.post(
  '/projects/:projectId/files',
  requireAuth,
  upload.single('file'),
  async (req, res, next) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          error: { message: 'No file uploaded', code: 'VALIDATION_ERROR', details: {} },
        });
      }

      const project = await Project.findOne({ id: req.params.projectId });
      if (!project) {
        // Clean up uploaded file
        fs.unlink(req.file.path, () => {});
        return res.status(404).json({
          error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
        });
      }

      const member = await TeamMember.findOne({
        project_id: req.params.projectId,
        user_id: req.user.id,
      });
      if (!member) {
        fs.unlink(req.file.path, () => {});
        return res.status(403).json({
          error: {
            message: 'Only team members can upload files',
            code: 'FORBIDDEN',
            details: {},
          },
        });
      }

      const record = new ProjectFile({
        project_id: req.params.projectId,
        uploader_id: req.user.id,
        filename: req.file.originalname || req.file.filename,
        file_path: req.file.path,
        file_size: req.file.size,
        mime_type: req.file.mimetype || null,
      });
      await record.save();

      const activity = new Activity({
        user_id: req.user.id,
        project_id: req.params.projectId,
        activity_type: 'file_uploaded',
        title: 'File uploaded',
        description: `${req.user.name} uploaded '${record.filename}'`,
      });
      await activity.save();

      await awardXP(req.user, 'file_uploaded', `Uploaded '${record.filename}'`);

      return res.status(201).json({
        id: record.id,
        filename: record.filename,
        file_size: record.file_size,
        mime_type: record.mime_type,
        created_at: record.created_at,
        uploader_name: req.user.name,
      });
    } catch (err) {
      if (req.file) fs.unlink(req.file.path, () => {});
      next(err);
    }
  }
);

// GET /api/projects/:projectId/files
projectFilesRouter.get(
  '/projects/:projectId/files',
  requireAuth,
  async (req, res, next) => {
    try {
      const project = await Project.findOne({ id: req.params.projectId });
      if (!project) {
        return res.status(404).json({
          error: { message: 'Project not found', code: 'NOT_FOUND', details: {} },
        });
      }

      const member = await TeamMember.findOne({
        project_id: req.params.projectId,
        user_id: req.user.id,
      });
      if (!member) {
        return res.status(403).json({
          error: {
            message: 'Only team members can view files',
            code: 'FORBIDDEN',
            details: {},
          },
        });
      }

      const files = await ProjectFile.find({ project_id: req.params.projectId }).sort({
        created_at: -1,
      });

      const result = await Promise.all(
        files.map(async (f) => {
          const uploader = await User.findOne({ id: f.uploader_id });
          return {
            id: f.id,
            filename: f.filename,
            file_size: f.file_size,
            mime_type: f.mime_type,
            created_at: f.created_at,
            uploader_name: uploader ? uploader.name : null,
          };
        })
      );

      return res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/files/:fileId/download
projectFilesRouter.get('/files/:fileId/download', requireAuth, async (req, res, next) => {
  try {
    const record = await ProjectFile.findOne({ id: req.params.fileId });
    if (!record) {
      return res.status(404).json({
        error: { message: 'File not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const member = await TeamMember.findOne({
      project_id: record.project_id,
      user_id: req.user.id,
    });
    if (!member) {
      return res.status(403).json({
        error: {
          message: 'Only team members can download files',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    if (!fs.existsSync(record.file_path)) {
      return res.status(404).json({
        error: { message: 'File not found on server', code: 'NOT_FOUND', details: {} },
      });
    }

    return res.download(record.file_path, record.filename);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/files/:fileId
projectFilesRouter.delete('/files/:fileId', requireAuth, async (req, res, next) => {
  try {
    const record = await ProjectFile.findOne({ id: req.params.fileId });
    if (!record) {
      return res.status(404).json({
        error: { message: 'File not found', code: 'NOT_FOUND', details: {} },
      });
    }

    const project = await Project.findOne({ id: record.project_id });
    const isUploader = record.uploader_id === req.user.id;
    const isOwner = project && project.owner_id === req.user.id;

    if (!isUploader && !isOwner) {
      return res.status(403).json({
        error: {
          message: 'Only the uploader or project owner can delete files',
          code: 'FORBIDDEN',
          details: {},
        },
      });
    }

    if (fs.existsSync(record.file_path)) {
      fs.unlinkSync(record.file_path);
    }
    await ProjectFile.deleteOne({ _id: record._id });

    return res.json({ message: 'File deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = projectFilesRouter;
