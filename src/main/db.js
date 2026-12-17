import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { randomUUID } from 'crypto'

let db
function getDb() {
  if (db) return db
  db = new Database(join(app.getPath('userData'), 'school.db'))
  db.exec(`CREATE TABLE IF NOT EXISTS receipts (
    number INTEGER PRIMARY KEY AUTOINCREMENT,
    id TEXT UNIQUE NOT NULL,
    date TEXT NOT NULL,
    student TEXT NOT NULL,
    section TEXT NOT NULL,
    class TEXT NOT NULL,
    arm TEXT,
    purpose TEXT NOT NULL,
    total_kobo INTEGER NOT NULL,
    term TEXT NOT NULL,
    session TEXT NOT NULL
  )`)
  return db
}

export function saveReceipt(r) {
  getDb().prepare(`INSERT INTO receipts
    (id, date, student, section, class, arm, purpose, total_kobo, term, session)
    VALUES (@id, @date, @student, @section, @class, @arm, @purpose, @total_kobo, @term, @session)`)
    .run({ ...r, id: randomUUID(), total_kobo: Math.round(r.total * 100) })
}

export function listReceipts() {
  return getDb().prepare('SELECT * FROM receipts ORDER BY number DESC').all()
}