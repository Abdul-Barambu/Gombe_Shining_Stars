import { getDb } from './index'

export const listClasses = () =>
  getDb().prepare('SELECT * FROM classes ORDER BY section, name').all()

const split = (s) => s.split(', ').filter(Boolean)
const byId = (id) => getDb().prepare('SELECT * FROM classes WHERE id = ?').get(id)
const setArms = (id, arms) => getDb().prepare('UPDATE classes SET arms = ? WHERE id = ?').run(arms.join(', '), id)
const used = (name, arm) => getDb().prepare('SELECT 1 FROM receipts WHERE class = ? AND arm = ?').get(name, arm)

function drop(row, arm) {
  const rest = split(row.arms).filter((a) => a !== arm)
  if (arm && rest.length) setArms(row.id, rest)
  else getDb().prepare('DELETE FROM classes WHERE id = ?').run(row.id)
}

function add(section, name, arm) {
  const db = getDb()
  const c = db.prepare('SELECT * FROM classes WHERE name = ?').get(name)
  if (!c) {
    db.prepare('INSERT INTO classes (section, name, arms) VALUES (?, ?, ?)').run(section, name, arm)
    return name
  }
  const arms = split(c.arms)
  if (c.section !== section) throw new Error(`${c.name} is already under ${c.section}.`)
  if (!arm || arms.includes(arm)) throw new Error('That class already exists.')
  if (!arms.length && used(c.name, '')) throw new Error(`${c.name} already has receipts without a letter.`)
  setArms(c.id, [...arms, arm].sort())
  return c.name
}

// "Primary 1A" is stored as class "Primary 1" with arm "A".
export function saveClass({ section, name, old }) {
  const text = name.trim().replace(/\s+/g, ' ')
  if (!text) return 'Type a class name.'
  const match = text.match(/^(.*\d)\s?([A-Za-z])$/)
  const base = match ? match[1] : text
  const arm = match ? match[2].toUpperCase() : ''
  try {
    getDb().transaction(() => {
      const before = old && byId(old.id)
      if (before) drop(before, old.arm)
      const saved = add(section, base, arm)
      if (before) {
        getDb().prepare('UPDATE receipts SET section = ?, class = ?, arm = ? WHERE class = ? AND arm = ?')
          .run(section, saved, arm, before.name, old.arm)
      }
    })()
  } catch (e) {
    return e.message
  }
  return ''
}

export function removeClass({ id, arm }) {
  const c = byId(id)
  if (used(c.name, arm)) return 'This class has receipts, so it cannot be removed.'
  drop(c, arm)
  return ''
}
