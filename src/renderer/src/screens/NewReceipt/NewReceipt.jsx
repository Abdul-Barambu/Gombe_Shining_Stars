import { useEffect, useState } from 'react'
import ReceiptPaper, { fromRecord, printReceipt } from '../../components/ReceiptPaper'
import { notify } from '../../components/Toast'
import ReceiptForm from './ReceiptForm'

const today = () => new Date().toLocaleDateString('en-CA')
const blank = { date: today(), student: '', section: 'Primary', classKey: '', purpose: 'School fees', total: '' }

export default function NewReceipt() {
  const [form, setForm] = useState(blank)
  const [classes, setClasses] = useState([])
  const [school, setSchool] = useState(null)
  const [next, setNext] = useState(1)
  const [saved, setSaved] = useState(null)
  const [busy, setBusy] = useState(false)

  const refresh = () => window.api.nextNumber().then(setNext)
  useEffect(() => {
    window.api.listClasses().then(setClasses)
    window.api.getSettings().then(setSchool)
    refresh()
  }, [])

  // One option per class arm, for example Primary 1A
  const options = classes.flatMap((c) => (c.arms ? c.arms.split(', ') : ['']).map((arm) => ({
    key: `${c.name}|${arm}`, section: c.section, class: c.name, arm, label: c.name + arm })))
  const chosen = options.find((o) => o.section === form.section && o.key === form.classKey)
  const amount = Number(form.total.replace(/,/g, ''))

  const save = async () => {
    const problem = !form.student.trim() ? 'Type the student name.'
      : !chosen ? 'Choose a class.'
      : !(amount > 0) ? 'Type the total amount.' : ''
    if (problem) return notify(problem, true)
    setBusy(true)
    try {
      setSaved(await window.api.saveReceipt({ date: form.date, student: form.student.trim(), section: chosen.section,
        class: chosen.class, arm: chosen.arm, purpose: form.purpose, total: amount, term: school.term, session: school.session }))
    } catch {
      notify('Could not save the receipt.', true)
      setBusy(false)
    }
  }

  // Print after the saved receipt (with its final number) has been drawn
  useEffect(() => {
    if (!saved) return
    printReceipt(school.paper)
    notify('Receipt saved')
    setSaved(null)
    setBusy(false)
    setForm({ ...blank, date: form.date, section: form.section })
    refresh()
  }, [saved])

  if (!school) return null
  const data = saved ? fromRecord(saved) : {
    number: next, date: form.date, student: form.student || 'Student name', className: chosen?.label || 'Class',
    purpose: form.purpose, total: amount > 0 ? amount : 0, term: `${school.term}, ${school.session}` }
  return (
    <>
      <h1>New receipt</h1>
      <div className="newgrid">
        <ReceiptForm form={form} set={setForm} options={options} onSave={save} busy={busy} />
        <div className="paperwrap"><ReceiptPaper school={school} data={data} /></div>
      </div>
    </>
  )
}
