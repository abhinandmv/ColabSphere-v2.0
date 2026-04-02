'use strict';

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const chatMessageSchema = new mongoose.Schema(
  {
    id: { type: String, default: uuidv4 },
    project_id: { type: String, required: true },
    user_id: { type: String, required: true },
    content: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'chat_messages', versionKey: false }
);

chatMessageSchema.index({ project_id: 1, created_at: -1 });
chatMessageSchema.index({ id: 1 });

chatMessageSchema.pre('save', function (next) {
  if (!this.id) this.id = uuidv4();
  next();
});

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
