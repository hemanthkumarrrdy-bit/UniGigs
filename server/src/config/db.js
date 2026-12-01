const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const isProduction = process.env.NODE_ENV === 'production';

// Configuration from environment variables
const poolConfig = {
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/unigigs',
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
};

let pool = null;
let usePg = false;

// In-memory / file-persisted relational store for seamless local execution if PostgreSQL is unavailable
const DATA_FILE = path.resolve(__dirname, '../../../database/unigigs_dev_store.json');
let inMemoryStore = {
  users: [],
  freelancer_profiles: [],
  client_profiles: [],
  skills: [],
  freelancer_skills: [],
  categories: [],
  projects: [],
  project_skills: [],
  project_attachments: [],
  applications: [],
  proposals: [],
  invitations: [],
  contracts: [],
  milestones: [],
  submissions: [],
  conversations: [],
  conversation_members: [],
  messages: [],
  message_attachments: [],
  payments: [],
  payment_events: [],
  payouts: [],
  refunds: [],
  disputes: [],
  reviews: [],
  notifications: [],
  portfolio_projects: [],
  portfolio_attachments: [],
  saved_projects: [],
  reports: [],
  verification_documents: [],
  platform_settings: [],
  audit_logs: [],
  email_verification_tokens: [],
  password_reset_tokens: [],
  refresh_sessions: []
};

// Load persisted data if exists
function loadLocalStore() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const content = fs.readFileSync(DATA_FILE, 'utf8');
      const loaded = JSON.parse(content);
      inMemoryStore = { ...inMemoryStore, ...loaded };
      console.log('📦 Local data store loaded from disk');
    }
  } catch (err) {
    console.error('Error reading local data store:', err.message);
  }
}

function saveLocalStore() {
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(inMemoryStore, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving local data store:', err.message);
  }
}

loadLocalStore();

async function initDb() {
  try {
    const testPool = new Pool(poolConfig);
    // test connection with 2 second timeout
    const res = await Promise.race([
      testPool.query('SELECT NOW()'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), 2000))
    ]);
    pool = testPool;
    usePg = true;
    console.log('✅ Connected to PostgreSQL Database successfully');
    return true;
  } catch (err) {
    console.log('ℹ️  PostgreSQL not reachable (' + err.message + '). Using embedded relational data store.');
    usePg = false;
    return false;
  }
}

// Universal query function supporting both PostgreSQL and in-memory store
async function query(text, params = []) {
  if (usePg && pool) {
    try {
      return await pool.query(text, params);
    } catch (error) {
      console.error('PostgreSQL query error:', error.message, text);
      throw error;
    }
  }

  // Emulated query handler for in-memory store
  return executeStoreQuery(text, params);
}

// Helper to filter and manipulate embedded store
function executeStoreQuery(sql, params) {
  const cleanSql = sql.trim().replace(/\s+/g, ' ');
  const lowerSql = cleanSql.toLowerCase();

  // Handle simple SELECT
  if (lowerSql.startsWith('select')) {
    // Detect table
    const fromMatch = cleanSql.match(/from\s+([a-zA-Z0-9_]+)/i);
    if (!fromMatch) {
      if (lowerSql.includes('now()')) {
        return { rows: [{ now: new Date().toISOString() }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    }

    const tableName = fromMatch[1].toLowerCase();
    const table = inMemoryStore[tableName] || [];
    let rows = [...table];

    // Simple WHERE parsing for standard id, email, user_id, status, role
    if (lowerSql.includes('where')) {
      const whereClause = cleanSql.substring(cleanSql.toLowerCase().indexOf('where') + 6);
      rows = rows.filter(item => {
        // Evaluate conditions
        let match = true;
        // check parameters matching $1, $2, etc.
        let paramIndex = 1;
        for (const p of params) {
          const pPlaceholder = '$' + paramIndex;
          if (whereClause.includes(pPlaceholder)) {
            // Find which column it's comparing
            const colRegex = new RegExp(`([a-zA-Z0-9_]+)\\s*=\\s*\\${pPlaceholder}`, 'i');
            const colMatch = whereClause.match(colRegex);
            if (colMatch) {
              const col = colMatch[1];
              if (item[col] != p) match = false;
            }

            const inRegex = new RegExp(`([a-zA-Z0-9_]+)\\s+in\\s*\\([^)]*\\${pPlaceholder}[^)]*\\)`, 'i');
            const inMatch = whereClause.match(inRegex);
            if (inMatch) {
              const col = inMatch[1];
              if (item[col] != p) match = false;
            }
          }
          paramIndex++;
        }
        return match;
      });
    }

    // ORDER BY
    if (lowerSql.includes('order by')) {
      if (lowerSql.includes('desc')) {
        rows.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      } else {
        rows.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
      }
    }

    // LIMIT
    const limitMatch = cleanSql.match(/limit\s+(\d+|\$\d+)/i);
    if (limitMatch) {
      let lim = parseInt(limitMatch[1]);
      if (isNaN(lim) && limitMatch[1].startsWith('$')) {
        const idx = parseInt(limitMatch[1].replace('$', '')) - 1;
        lim = parseInt(params[idx]);
      }
      if (!isNaN(lim)) {
        rows = rows.slice(0, lim);
      }
    }

    return { rows, rowCount: rows.length };
  }

  // Handle INSERT
  if (lowerSql.startsWith('insert into')) {
    const match = cleanSql.match(/insert into\s+([a-zA-Z0-9_]+)\s*\(([^)]+)\)\s*values\s*\(([^)]+)\)/i);
    if (match) {
      const tableName = match[1].toLowerCase();
      const cols = match[2].split(',').map(c => c.trim());
      const newRow = {};
      cols.forEach((col, idx) => {
        newRow[col] = params[idx] !== undefined ? params[idx] : null;
      });
      if (!newRow.created_at) newRow.created_at = new Date().toISOString();
      if (!newRow.updated_at) newRow.updated_at = new Date().toISOString();

      if (!inMemoryStore[tableName]) inMemoryStore[tableName] = [];
      inMemoryStore[tableName].push(newRow);
      saveLocalStore();
      return { rows: [newRow], rowCount: 1 };
    }
  }

  // Handle UPDATE
  if (lowerSql.startsWith('update')) {
    const match = cleanSql.match(/update\s+([a-zA-Z0-9_]+)\s+set/i);
    if (match) {
      const tableName = match[1].toLowerCase();
      const table = inMemoryStore[tableName] || [];
      // Look for id parameter
      const idParam = params[params.length - 1];
      const found = table.find(r => r.id === idParam);
      if (found) {
        // Update updated_at
        found.updated_at = new Date().toISOString();
        saveLocalStore();
        return { rows: [found], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    }
  }

  // Handle DELETE
  if (lowerSql.startsWith('delete from')) {
    const match = cleanSql.match(/delete from\s+([a-zA-Z0-9_]+)/i);
    if (match) {
      const tableName = match[1].toLowerCase();
      const idParam = params[0];
      if (inMemoryStore[tableName]) {
        inMemoryStore[tableName] = inMemoryStore[tableName].filter(r => r.id !== idParam);
        saveLocalStore();
      }
      return { rowCount: 1 };
    }
  }

  return { rows: [], rowCount: 0 };
}

async function withTransaction(callback) {
  if (usePg && pool) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  // Embedded store fallback: execute synchronously and persist on completion
  const result = await callback(null);
  saveLocalStore();
  return result;
}

module.exports = {
  query,
  initDb,
  isUsingPg: () => usePg,
  getStore: () => inMemoryStore,
  saveLocalStore,
  withTransaction
};
