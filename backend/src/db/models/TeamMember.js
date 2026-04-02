'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const teamMemberSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    project_id: { type: String, required: true },
    role: { type: String, required: true, default: '' },
    joined_at: { type: Date, default: Date.now },
  },
  { collection: 'team_members', versionKey: false }
);

teamMemberSchema.index({ project_id: 1, user_id: 1 });

teamMemberSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('TeamMember', teamMemberSchema);
