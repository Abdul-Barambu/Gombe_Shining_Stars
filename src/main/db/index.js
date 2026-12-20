import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { migrate } from './migrate'

let db
export function getDb() {
  if (db) return db
  db = new Database(join(app.getPath('userData'), 'gssc.db'))
  db.exec(`
    CREATE TABLE IF NOT EXISTS classes (id INTEGER PRIMARY KEY, section TEXT NOT NULL,
      name TEXT NOT NULL UNIQUE COLLATE NOCASE, arms TEXT NOT NULL DEFAULT '');
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS receipts (number INTEGER PRIMARY KEY AUTOINCREMENT,
      id TEXT UNIQUE NOT NULL, date TEXT NOT NULL, student TEXT NOT NULL, section TEXT NOT NULL,
      class TEXT NOT NULL, arm TEXT NOT NULL DEFAULT '', purpose TEXT NOT NULL,
      total_kobo INTEGER NOT NULL, term TEXT NOT NULL, session TEXT NOT NULL);
  `)
  migrate(db)
  return db
}

export function closeDb() {
  db?.close()
  db = undefined
}
