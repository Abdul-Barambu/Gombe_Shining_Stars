import { getDb } from './index'

const defaults = { name: 'Gombe Shining Stars College', address: 'Behind Investment Quarters',
  phone: '', term: 'First Term', session: '2026/2027', paper: 'A5', logo: '' }

export function getSettings() {
  const rows = getDb().prepare('SELECT key, value FROM settings').all()
  return { ...defaults, ...Object.fromEntries(rows.map((r) => [r.key, r.value])) }
}

export function saveSettings(s) {
  const put = getDb().prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
  getDb().transaction(() => Object.entries(s).forEach(([k, v]) => put.run(k, String(v))))()
}
