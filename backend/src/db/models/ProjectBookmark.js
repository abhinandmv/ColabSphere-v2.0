'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectBookmarkSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    project_id: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'project_bookmarks', versionKey: false }
);

projectBookmarkSchema.index({ user_id: 1, project_id: 1 }, { unique: true });

projectBookmarkSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('ProjectBookmark', projectBookmarkSchema);
