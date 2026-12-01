const db = require('./db');
const fs = require('fs');
const path = require('path');

async function migrate() {
  console.log('🚀 Running UniGigs Database Migrations...');
  await db.initDb();

  if (db.isUsingPg()) {
    const migrationsDir = path.resolve(__dirname, '../../../database/migrations');
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
      console.log(`  Applying migration: ${file}...`);
      const migrationSql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      await db.query(migrationSql);
    }
    console.log('✅ All PostgreSQL Schema migrations applied successfully!');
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
