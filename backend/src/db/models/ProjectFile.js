'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const projectFileSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    project_id: { type: String, required: true },
    uploader_id: { type: String, required: true },
    filename: { type: String, required: true },
    file_path: { type: String, required: true },
    file_size: { type: Number, default: 0 },
    mime_type: { type: String, default: null },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'project_files', versionKey: false }
);

projectFileSchema.index({ project_id: 1, created_at: -1 });

projectFileSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('ProjectFile', projectFileSchema);
