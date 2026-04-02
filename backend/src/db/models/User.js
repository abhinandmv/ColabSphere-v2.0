'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const userSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    clerk_user_id: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: '' },
    name: { type: String, required: true, default: '' },
    avatar: { type: String, default: null },
    country: { type: String, default: '' },
    timezone: { type: String, default: '' },
    skills: { type: [String], default: [] },
    interests: { type: [String], default: [] },
    bio: { type: String, default: '' },
    github: { type: String, default: null },
    linkedin: { type: String, default: null },
    onboarding_completed: { type: Boolean, default: false },
    xp_points: { type: Number, default: 0 },
    level: { type: String, default: 'Rookie' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'users', versionKey: false }
);

userSchema.index({ id: 1 }, { unique: true });

// Ensure id is set before saving if not present
userSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('User', userSchema);
