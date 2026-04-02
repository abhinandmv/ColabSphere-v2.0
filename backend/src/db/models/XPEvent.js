'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const xpEventSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    event_type: { type: String, required: true },
    points: { type: Number, required: true },
    description: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'xp_events', versionKey: false }
);

xpEventSchema.index({ user_id: 1, created_at: -1 });

xpEventSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('XPEvent', xpEventSchema);
