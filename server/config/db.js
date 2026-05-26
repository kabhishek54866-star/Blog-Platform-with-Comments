/**
 * Database Configuration
 * 
 * Initializes SQLite database using sql.js (pure JavaScript, no native build required).
 * Creates tables for users, posts, and comments if they don't exist.
 * Persists the database to a file and auto-saves after write operations.
 */

const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

// Database file path
const DB_PATH = path.join(__dirname, '..', 'blog.db');

let db = null;

/**
 * Initialize the database.
 * Loads existing database file or creates a new one.
 * Returns a promise that resolves with the db instance.
 */
async function initializeDatabase() {
  const SQL = await initSqlJs();

  // Load existing database file if it exists, otherwise create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log('📂 Loaded existing database from blog.db');
  } else {
    db = new SQL.Database();
    console.log('🆕 Created new database');
  }

  // Enable foreign key constraints
  db.run('PRAGMA foreign_keys = ON');

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      body TEXT NOT NULL,
      post_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Save initial state
  saveDatabase();

  console.log('✅ Database tables initialized');
  return db;
}

/**
 * Save the in-memory database to disk.
 * Call this after any write operation (INSERT, UPDATE, DELETE).
 */
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

/**
 * Get the database instance.
 * Returns null if not yet initialized.
 */
function getDb() {
  return db;
}

/**
 * Helper: Run a SELECT query and return all rows as an array of objects.
 * sql.js returns results in a different format, so this normalizes it.
 */
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

/**
 * Helper: Run a SELECT query and return the first row as an object, or null.
 */
function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Helper: Run an INSERT/UPDATE/DELETE statement.
 * Returns { changes, lastInsertRowid }.
 */
function runStatement(sql, params = []) {
  db.run(sql, params);
  const changes = db.getRowsModified();
  const lastRow = queryOne('SELECT last_insert_rowid() as id');
  saveDatabase(); // Persist after every write
  return {
    changes,
    lastInsertRowid: lastRow ? lastRow.id : 0
  };
}

module.exports = {
  initializeDatabase,
  getDb,
  saveDatabase,
  queryAll,
  queryOne,
  runStatement
};
