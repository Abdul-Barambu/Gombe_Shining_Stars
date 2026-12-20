import { useEffect, useState } from 'react'
import { notify } from '../../components/Toast'
import Icon from '../../components/Icon'
import ManageClasses from './ManageClasses'

export default function Settings({ onSaved }) {
  const [s, setS] = useState(null)
  const [classes, setClasses] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => { window.api.getSettings().then(setS) }, [])
  if (classes) return <ManageClasses onBack={() => setClasses(false)} />
  if (!s) return null
  const set = (k, v) => { setS({ ...s, [k]: v }) }
  const field = (k, label) => <label>{label}<input value={s[k]} onChange={(e) => set(k, e.target.value)} /></label>
  const runBackup = async () => {
    setBusy(true)
    try {
      const r = await window.api.backup()
      if (r.message) notify(r.message, r.error)
    } catch (e) {
      notify('Backup failed: ' + String(e.message).replace(/^Error invoking remote method '\w+': (Error: )?/, ''), true)
    }
    setBusy(false)
  }
  const runRestore = async () => {
    try {
      const r = await window.api.restore()
      if (r.error) notify(r.error, true)
      if (r.done) {
        notify('Records restored')
        setTimeout(() => window.location.reload(), 1500)
      }
    } catch {
      notify('Restore failed. Try the file again.', true)
    }
  }
  const pick = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('logo', reader.result)
    reader.readAsDataURL(file)
  }
  return (
    <>
      <h1>Settings</h1>
      <div className="grid card">
        {field('name', 'School name')}{field('address', 'Address')}{field('phone', 'Phone')}
        <label>Current term
          <select value={s.term} onChange={(e) => set('term', e.target.value)}>
            <option>First Term</option><option>Second Term</option><option>Third Term</option>
          </select>
        </label>
        {field('session', 'Current session')}
        <label>Paper size
          <select value={s.paper} onChange={(e) => set('paper', e.target.value)}><option>A5</option><option>A4</option></select>
        </label>
        <label>School logo<input type="file" accept="image/*" onChange={pick} /></label>
        {s.logo && <img className="logo" src={s.logo} alt="School logo" />}
      </div>
      <div className="actions" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <button className="primary" onClick={async () => { await window.api.saveSettings(s); onSaved(); notify('Settings saved') }}><Icon name="save" />Save settings</button>
        <button className="navy" onClick={() => setClasses(true)}><Icon name="classes" />Manage classes</button>
        <button className="green" disabled={busy} onClick={runBackup}><Icon name="backup" />{busy ? 'Backing up…' : 'Back up records'}</button>
        <button className="navy" onClick={runRestore}><Icon name="back" />Restore backup</button>
      </div>
    </>
  )
}
