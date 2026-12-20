import { randomInt } from 'crypto'

// Letters without look-alikes (no I, L or O)
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ'
const pick = (chars, n) => Array.from({ length: n }, () => chars[randomInt(chars.length)]).join('')
const code = () => pick('0123456789', 3) + pick(LETTERS, 2)

// A code like 482KM: 3 numbers then 2 letters, about 529,000 possibilities, and each one is checked against the database
export function makeRef(db) {
  for (;;) {
    const ref = code()
    if (!db.prepare('SELECT 1 FROM receipts WHERE ref = ?').get(ref)) return ref
  }
}

export const validRef = (ref) => /^\d{3}[A-HJKMNP-Z]{2}$/.test(ref || '')

// Gives receipts made before this update their own code
export function migrate(db) {
  const cols = db.prepare('PRAGMA table_info(receipts)').all().map((c) => c.name)
  if (!cols.includes('ref')) db.exec('ALTER TABLE receipts ADD COLUMN ref TEXT')
  const old = db.prepare('SELECT number FROM receipts WHERE ref IS NULL').all()
  const set = db.prepare('UPDATE receipts SET ref = ? WHERE number = ?')
  db.transaction(() => old.forEach((r) => set.run(makeRef(db), r.number)))()
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS receipts_ref ON receipts(ref)')
}