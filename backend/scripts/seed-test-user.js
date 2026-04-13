/**
 * Creates a fixed demo account for instructor testing (D2L submission comment).
 * Run once against the same MongoDB your deployed API uses:
 *   node scripts/seed-test-user.js
 * Requires MONGO_URI (or default local).
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/comp3133_assignment2';

const SEED_USERNAME = process.env.SEED_USERNAME || 'demo_instructor';
const SEED_EMAIL = process.env.SEED_EMAIL || 'demo_instructor@gbctest.local';
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'DemoPass123!';

async function main() {
  await mongoose.connect(MONGO_URI);
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);
  await User.findOneAndUpdate(
    { username: SEED_USERNAME },
    { username: SEED_USERNAME, email: SEED_EMAIL, passwordHash },
    { upsert: true, new: true }
  );
  console.log('Test user ready:');
  console.log('  Username:', SEED_USERNAME);
  console.log('  Password:', SEED_PASSWORD);
  console.log('Paste these into the D2L submission comment (and README TEST_CREDENTIALS).');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
