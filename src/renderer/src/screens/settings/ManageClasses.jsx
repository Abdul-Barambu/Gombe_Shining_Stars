import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import { notify } from '../../components/Toast'
import { SECTIONS } from '../Records/Sections'

export default function ManageClasses({ onBack }) {
  const [list, setList] = useState([])
  const [section, setSection] = useState('Primary')
  const [name, setName] = useState('')
  const [old, setOld] = useState(null)
  const [msg, setMsg] = useState('')
  const load = () => window.api.listClasses().then(setList)
  useEffect(() => { load() }, [])

  const reset = () => { setName(''); setOld(null) }
  const done = (error, text) => { setMsg(error); if (!error) { notify(text); reset(); load() } }
  const save = async (e) => {
    e.preventDefault()
    done(await window.api.saveClass({ section, name, old }), old ? 'Class updated' : 'Class added')
  }
  // One row for each class, for example Primary 1A and Primary 1B
  const rows = list.flatMap((c) => c.arms.split(', ').map((arm) => ({ ...c, arm, label: c.name + arm })))

  return (
    <>
      <h1>Classes</h1>
      <div className="crumbs"><button className="round" aria-label="Back to settings" onClick={onBack}><Icon name="back" /></button><strong>Settings</strong></div>
      <form className="row card" onSubmit={save}>
        <label>Section
          <select value={section} onChange={(e) => setSection(e.target.value)}>
            {SECTIONS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>Class
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Primary 1A" />
        </label>
        <button className="primary">{old ? 'Save changes' : 'Add class'}</button>
        {old && <button type="button" onClick={reset}>Cancel</button>}
      </form>
      <p role="alert">{msg}</p>
      {SECTIONS.filter((s) => rows.some((r) => r.section === s)).map((s) => (
        <section key={s}>
          <h3>{s}</h3>
          <table><tbody>{rows.filter((r) => r.section === s).map((r) => (
            <tr key={r.label}>
              <td>{r.label}</td>
              <td className="end">
                <button onClick={() => { setSection(s); setName(r.label); setOld({ id: r.id, arm: r.arm }) }}>Edit</button>{' '}
                <button onClick={async () => done(await window.api.removeClass({ id: r.id, arm: r.arm }), 'Class removed')}>Remove</button>
              </td>
            </tr>
          ))}</tbody></table>
        </section>
      ))}
    </>
  )
}
