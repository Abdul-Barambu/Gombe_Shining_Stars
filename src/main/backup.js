import { app, dialog, BrowserWindow } from 'electron'
import { mkdir, writeFile, rm } from 'fs/promises'
import { join } from 'path'
import { getDb } from './db/index'
import { getSettings } from './db/settings'
import { listClasses } from './db/classes'

const safe = (s) => s.replace(/[<>:"/\\|?*]/g, '-').replace(/[. ]+$/, '') || 'Unnamed'
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const naira = (kobo) => '₦' + (kobo / 100).toLocaleString('en-NG')

function html(school, title, rows) {
  const body = rows.map((r) => `<tr><td>${String(r.number).padStart(4, '0')}</td><td>${esc(r.date)}</td><td>${esc(r.student)}</td><td>${esc(r.purpose)}</td><td>${esc(r.term)}, ${esc(r.session)}</td><td>${naira(r.total_kobo)}</td></tr>`).join('')
  return `<!doctype html><meta charset="utf-8"><style>body{font:12px 'Segoe UI',sans-serif}h1,h2{margin:0 0 6px;color:#1f1a70}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{border:1px solid #bbb;padding:6px;text-align:left}thead{display:table-header-group}</style>
  <h1>${esc(school.name)}</h1><h2>${esc(title)}</h2>
  ${rows.length ? `<table><thead><tr><th>No.</th><th>Date</th><th>Student</th><th>Purpose</th><th>Term</th><th>Total</th></tr></thead><tbody>${body}</tbody></table>` : '<p>No receipts yet.</p>'}`
}

export async function backup() {
  const { canceled, filePaths } = await dialog.showOpenDialog({
    title: 'Choose where to save the backup', properties: ['openDirectory', 'createDirectory'] })
  if (canceled) return {}

  const stamp = new Date().toLocaleString('sv').replace(' ', ' at ').replace(/:/g, '-')
  const root = join(filePaths[0], `Receipts backup ${stamp}`)
  const receipts = getDb().prepare('SELECT * FROM receipts ORDER BY number').all()

  // Every class gets a folder, even one with no receipts yet
  const groups = new Map()
  const group = (section, name) => {
    const key = `${section}|${name}`
    if (!groups.has(key)) groups.set(key, { section, name, rows: [] })
    return groups.get(key)
  }
  listClasses().forEach((c) => c.arms.split(', ').forEach((a) => group(c.section, c.name + a)))
  receipts.forEach((r) => group(r.section, r.class + r.arm).rows.push(r))

  await mkdir(root, { recursive: true })
  // The restore file comes first, because it is the part that matters most
  await getDb().backup(join(root, 'Restore file (do not delete).db'))

  const school = getSettings()
  const temp = join(app.getPath('temp'), 'gssc-backup.html')
  let win
  try {
    win = new BrowserWindow({ show: false })
    for (const g of groups.values()) {
      const dir = join(root, safe(g.section), safe(g.name))
      await mkdir(dir, { recursive: true })
      await writeFile(temp, html(school, `${g.section}: ${g.name}`, g.rows))
      await win.loadFile(temp)
      await writeFile(join(dir, `${safe(g.name)} records.pdf`), await win.webContents.printToPDF({ pageSize: 'A4' }))
    }
  } catch (e) {
    console.error(e)
    return { error: true, message: `Restore file saved, but the PDFs failed: ${e.message}` }
  } finally {
    win?.destroy()
    await rm(temp, { force: true })
  }
  return { message: 'Backup saved' }
}
