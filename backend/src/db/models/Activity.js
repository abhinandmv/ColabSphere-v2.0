'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const activitySchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    project_id: { type: String, default: null },
    activity_type: { type: String, default: 'general' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'activities', versionKey: false }
);

activitySchema.index({ user_id: 1, created_at: -1 });

activitySchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('Activity', activitySchema);
