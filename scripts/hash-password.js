// One-off CLI helper to generate ADMIN_PASSWORD_HASH for .env.local
// Usage: node scripts/hash-password.js "yourPasswordHere"
const bcrypt = require('bcryptjs');

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/hash-password.js "yourPasswordHere"');
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
console.log(hash);
