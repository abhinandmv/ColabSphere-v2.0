'use strict';

const mongoose = require('mongoose');
const { MONGODB_URL } = require('../config');

async function connectDB(retries = 5, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(MONGODB_URL, { serverSelectionTimeoutMS: 10000 });
      console.log('Connected to MongoDB');
      return;
    } catch (err) {
      const isLast = attempt === retries;
      console.error(`MongoDB connection attempt ${attempt}/${retries} failed: ${err.message}`);
      if (err.message?.includes('whitelist') || err.message?.includes('IP')) {
        console.error(
          `\n  ⚠  Your IP (check https://api.ipify.org) may not be whitelisted in MongoDB Atlas.` +
          `\n     Go to Atlas → Network Access → Add IP Address.\n`
        );
      }
      if (isLast) {
        console.error('All connection attempts failed. Exiting.');
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

module.exports = { connectDB };
