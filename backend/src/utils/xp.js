'use strict';

const User = require('../db/models/User');
const XPEvent = require('../db/models/XPEvent');

const XP_EVENTS = {
  project_created: 20,
  project_completed: 100,
  joined_team: 15,
  accepted_request: 10,
  file_uploaded: 5,
  onboarding_completed: 25,
  message_milestone_10: 5,
};

const LEVEL_THRESHOLDS = [
  { min: 1000, level: 'Legend' },
  { min: 600, level: 'Architect' },
  { min: 300, level: 'Collaborator' },
  { min: 100, level: 'Builder' },
  { min: 0, level: 'Rookie' },
];

function calculateLevel(xp) {
  for (const { min, level } of LEVEL_THRESHOLDS) {
    if (xp >= min) return level;
  }
  return 'Rookie';
}

/**
 * Award XP to a user document for a given event.
 * Saves the updated user and creates an XPEvent record.
 * @param {object} user - Mongoose User document
 * @param {string} eventType
 * @param {string} [description]
 * @returns {Promise<number>} points awarded
 */
async function awardXP(user, eventType, description = '') {
  const points = XP_EVENTS[eventType] || 0;
  if (points === 0) return 0;

  user.xp_points = (user.xp_points || 0) + points;
  user.level = calculateLevel(user.xp_points);
  await user.save();

  const event = new XPEvent({
    user_id: user.id,
    event_type: eventType,
    points,
    description,
  });
  await event.save();

  return points;
}

module.exports = { awardXP, calculateLevel, XP_EVENTS };
