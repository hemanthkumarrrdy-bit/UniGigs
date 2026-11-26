const db = require('./db');
const fs = require('fs');
const path = require('path');

async function migrate() {
  console.log('🚀 Running UniGigs Database Migrations...');
  await db.initDb();

  if (db.isUsingPg()) {
    const migrationSql = fs.readFileSync(path.resolve(__dirname, '../../../database/migrations/001_create_tables.sql'), 'utf8');
    await db.query(migrationSql);
    console.log('✅ PostgreSQL Schema migrations applied successfully!');
  } else {
    console.log('ℹ️  PostgreSQL not connected. Local relational schema is initialized in JSON/Memory store.');
  }
}

if (require.main === module) {
  migrate().then(() => process.exit(0)).catch(err => {
    console.error('Migration failed:', err);
    process.exit(1);
  });
}

module.exports = { migrate };
