import { randomUUID } from 'crypto'
import { getDb } from './index'
import { makeRef, validRef } from './migrate'

export function saveReceipt(r) {
  const db = getDb()
  const taken = validRef(r.ref) && db.prepare('SELECT 1 FROM receipts WHERE ref = ?').get(r.ref)
  const ref = validRef(r.ref) && !taken ? r.ref : makeRef(db)
  const info = db.prepare(`INSERT INTO receipts (id, ref, date, student, section, class, arm, purpose, total_kobo, term, session)
    VALUES (@id, @ref, @date, @student, @section, @class, @arm, @purpose, @total_kobo, @term, @session)`)
    .run({ ...r, ref, id: randomUUID(), total_kobo: Math.round(r.total * 100) })
  return getDb().prepare('SELECT * FROM receipts WHERE number = ?').get(info.lastInsertRowid)
}

// The name stays the same, but it now returns the next random receipt code
export const nextNumber = () => makeRef(getDb())

export function listReceipts({ className, arm, term, search, page, size }) {
  const where = `WHERE class = @className AND arm = @arm AND (@term = '' OR term || ', ' || session = @term)
    AND (student LIKE @q OR ref LIKE @q)`
  const args = { className, arm, term, q: `%${search.trim()}%`, size, skip: (page - 1) * size }
  return {
    rows: getDb().prepare(`SELECT * FROM receipts ${where} ORDER BY number DESC LIMIT @size OFFSET @skip`).all(args),
    total: getDb().prepare(`SELECT COUNT(*) AS n FROM receipts ${where}`).get(args).n,
    terms: getDb().prepare("SELECT DISTINCT term || ', ' || session AS t FROM receipts").all().map((x) => x.t)
  }
}
