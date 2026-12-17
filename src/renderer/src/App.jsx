import { useEffect, useState } from 'react'

export default function App() {
  const [list, setList] = useState([])
  const load = () => window.api.listReceipts().then(setList)
  useEffect(() => { load() }, [])

  const add = async () => {
    await window.api.saveReceipt({
      date: '2026-12-16', student: 'Test Student', section: 'Primary',
      class: 'Primary 1', arm: 'A', purpose: 'School fees', total: 5000,
      term: 'First Term', session: '2026/2027'
    })
    load()
  }

  return (
    <div>
      <button onClick={add}>Save test receipt</button>
      {list.map((r) => (
        <p key={r.id}>#{r.number} {r.student}, {r.class}{r.arm}, {r.purpose}, ₦{r.total_kobo / 100}</p>
      ))}
    </div>
  )
}