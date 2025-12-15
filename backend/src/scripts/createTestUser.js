require('dotenv').config();
const jwt = require('jsonwebtoken');
const { query } = require('../db');

async function main(){
  const email = 'test@example.com';
  const [rows] = await query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
  let user;
  if (rows.length) user = rows[0];
  else {
    const [res] = await query('INSERT INTO users (googleId, email, name, avatarUrl) VALUES (?, ?, ?, ?)', ['local-test-id', email, 'Test User', null]);
    const [newRows] = await query('SELECT * FROM users WHERE id = ? LIMIT 1', [res.insertId]);
    user = newRows[0];
  }
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  console.log('Test token (paste into browser localStorage key \"token\"):\n\n', token);
  process.exit(0);
}

main().catch(e=>{ console.error(e); process.exit(1); });
