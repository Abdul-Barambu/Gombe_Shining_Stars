import { useState } from 'react'

// Temporary: the real form comes after approval. The button only helps you test Records.
export default function NewReceipt() {
  const [msg, setMsg] = useState('')
  const add = async () => {
    const [c] = await window.api.listClasses()
    if (!c) return setMsg('Add a class in Settings first.')
    const s = await window.api.getSettings()
    await window.api.saveReceipt({ date: new Date().toLocaleDateString('en-CA'), student: 'Test Student',
      section: c.section, class: c.name, arm: c.arms.split(', ')[0], purpose: 'School fees', total: 5000,
      term: s.term, session: s.session })
    setMsg(`Test receipt saved under ${c.section}, ${c.name}.`)
  }
  return (<><h1>New receipt</h1><button onClick={add}>Save test receipt</button><p>{msg}</p></>)
}
