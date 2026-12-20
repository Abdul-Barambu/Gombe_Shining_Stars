import { randomUUID } from 'crypto'
import { getDb } from './index'

export function saveReceipt(r) {
  const info = getDb().prepare(`INSERT INTO receipts (id, date, student, section, class, arm, purpose, total_kobo, term, session)
    VALUES (@id, @date, @student, @section, @class, @arm, @purpose, @total_kobo, @term, @session)`)
    .run({ ...r, id: randomUUID(), total_kobo: Math.round(r.total * 100) })
  return getDb().prepare('SELECT * FROM receipts WHERE number = ?').get(info.lastInsertRowid)
}

export function nextNumber() {
  const row = getDb().prepare("SELECT seq FROM sqlite_sequence WHERE name = 'receipts'").get()
  return (row ? row.seq : 0) + 1
}

export function listReceipts({ className, arm, term, search, page, size }) {
  const where = `WHERE class = @className AND arm = @arm AND (@term = '' OR term || ', ' || session = @term)
    AND (student LIKE @q OR printf('%04d', number) LIKE @q)`
  const args = { className, arm, term, q: `%${search.trim()}%`, size, skip: (page - 1) * size }
  return {
    rows: getDb().prepare(`SELECT * FROM receipts ${where} ORDER BY number DESC LIMIT @size OFFSET @skip`).all(args),
    total: getDb().prepare(`SELECT COUNT(*) AS n FROM receipts ${where}`).get(args).n,
    terms: getDb().prepare("SELECT DISTINCT term || ', ' || session AS t FROM receipts").all().map((x) => x.t)
  }
}
