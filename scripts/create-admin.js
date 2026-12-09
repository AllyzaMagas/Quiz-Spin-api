// Creates the first ADMIN account from ADMIN_SCHOOL_ID and ADMIN_PASSWORD.
// Does nothing if an admin already exists. Used by `npm run start:render` on Render.
require('dotenv').config({ quiet: true });
const { sequelize, User } = require('../src/models');

async function main() {
  const schoolId = process.env.ADMIN_SCHOOL_ID;
  const password = process.env.ADMIN_PASSWORD;
  if (!schoolId || !password) {
    console.log('ADMIN_SCHOOL_ID / ADMIN_PASSWORD not set: skipping admin creation.');
    await sequelize.close();
    return;
  }

  const existing = await User.findOne({ where: { role: 'admin' } });
  if (existing) {
    console.log('An admin account already exists: skipping.');
    await sequelize.close();
    return;
  }

  const { hash } = require('../src/utils/password');
  const passwordHash = await hash(password);
  await User.create({
    school_id: schoolId,
    full_name: 'Admin',
    email: schoolId + '@example.com',
    password_hash: passwordHash,
    role: 'admin',
  });
  console.log('Admin account created for', schoolId);
  await sequelize.close();
}

main().catch((error) => {
  console.error('CREATE ADMIN FAILED:', error.message);
  process.exit(1);
});
