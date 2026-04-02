'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const joinRequestSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    project_id: { type: String, required: true },
    role: { type: String, default: '' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'join_requests', versionKey: false }
);

joinRequestSchema.index({ id: 1 }, { unique: true });
joinRequestSchema.index({ project_id: 1, user_id: 1, status: 1 });

joinRequestSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('JoinRequest', joinRequestSchema);
