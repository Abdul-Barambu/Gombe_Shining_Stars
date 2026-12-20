import { SECTIONS } from '../Records/Sections'

export const PURPOSES = ['School fees', 'Uniform', 'Sports wear', 'Friday wear', 'Books', 'Examination fees']

export default function ReceiptForm({ form, set, options, onSave, busy }) {
  const inSection = options.filter((o) => o.section === form.section)
  const text = (k) => (e) => set({ ...form, [k]: e.target.value })
  return (
    <form className="card formgrid" onSubmit={(e) => { e.preventDefault(); onSave() }}>
      <label>Date<input type="date" value={form.date} onChange={text('date')} /></label>
      <label>Student name<input value={form.student} onChange={text('student')} placeholder="Full name" /></label>
      <label>Section
        <select value={form.section} onChange={(e) => set({ ...form, section: e.target.value, classKey: '' })}>
          {SECTIONS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Class
        <select value={form.classKey} onChange={text('classKey')}>
          <option value="">{inSection.length ? 'Choose class' : 'No classes here yet'}</option>
          {inSection.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </label>
      <label>Purpose of payment
        <select value={form.purpose} onChange={text('purpose')}>{PURPOSES.map((p) => <option key={p}>{p}</option>)}</select>
      </label>
      <label>Total (₦)<input inputMode="decimal" value={form.total} onChange={text('total')} placeholder="45000" /></label>
      <button className="primary wide" disabled={busy}>{busy ? 'Saving…' : 'Save & Print'}</button>
    </form>
  )
}
