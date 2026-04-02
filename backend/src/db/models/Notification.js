'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    user_id: { type: String, required: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    is_read: { type: Boolean, default: false },
    related_id: { type: String, default: null },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'notifications', versionKey: false }
);

notificationSchema.index({ id: 1 }, { unique: true });
notificationSchema.index({ user_id: 1, created_at: -1 });

notificationSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('Notification', notificationSchema);
