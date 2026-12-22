// One-time fix: Google sign-in used to give every new account the same fixed
// password. This replaces it with a random one for every affected account.
// Run once against each database:  node scripts/fixGooglePasswords.js
require('dotenv').config();
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.find({}, 'email password');
  let fixed = 0;
  for (const u of users) {
    if (u.password && (await bcrypt.compare('GOOGLE_AUTH', u.password))) {
      u.password = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      await u.save({ validateBeforeSave: false });
      fixed++;
    }
  }
  console.log(`Checked ${users.length} account(s), fixed ${fixed}.`);
  await mongoose.disconnect();
})().catch(err => { console.error(err.message); process.exit(1); });
