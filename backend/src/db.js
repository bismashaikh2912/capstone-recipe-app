const mysql = require('mysql2/promise');
require('dotenv').config();

const DATABASE_URL = process.env.DATABASE_URL || '';

function parseDatabaseUrl(dbUrl) {
  try {
    const url = new URL(dbUrl);
    return {
      host: url.hostname,
      port: url.port || 3306,
      user: url.username,
      password: url.password,
      database: url.pathname.replace(/^\//, '')
    };
  } catch (e) { return null; }
}

let config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3307,
  user: process.env.DB_USER || 'user',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'recipe_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  decimalNumbers: true,
};

if (DATABASE_URL) {
  const parsed = parseDatabaseUrl(DATABASE_URL);
  if (parsed) config = { ...config, ...parsed };
}

const pool = mysql.createPool(config);

module.exports = {
  pool,
  query: (sql, params) => pool.execute(sql, params),
};
