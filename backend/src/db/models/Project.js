'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const customLinkSchema = new mongoose.Schema(
  { name: String, url: String },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    owner_id: { type: String, required: true },
    tech_stack: { type: [String], default: [] },
    roles_needed: { type: [String], default: [] },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    duration: { type: String, default: '' },
    max_team_size: { type: Number, default: 5 },
    team_size: { type: Number, default: 1 },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    is_beginner_friendly: { type: Boolean, default: false },
    github_url: { type: String, default: null },
    figma_url: { type: String, default: null },
    docs_url: { type: String, default: null },
    notion_url: { type: String, default: null },
    linear_url: { type: String, default: null },
    vercel_url: { type: String, default: null },
    trello_url: { type: String, default: null },
    slack_url: { type: String, default: null },
    discord_url: { type: String, default: null },
    jira_url: { type: String, default: null },
    custom_links: { type: [customLinkSchema], default: [] },
    deletion_requested_by: { type: String, default: null },
    deletion_votes: { type: [String], default: [] },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'projects', versionKey: false }
);

projectSchema.index({ id: 1 }, { unique: true });

projectSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('Project', projectSchema);
