import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import Pagination from './Pagination'

const SIZE = 7

export default function ReceiptList({ cls, arm, onView }) {
  const [f, setF] = useState({ search: '', term: '', page: 1 })
  const [data, setData] = useState({ rows: [], total: 0, terms: [] })
  useEffect(() => { window.api.listReceipts({ ...f, className: cls.name, arm, size: SIZE }).then(setData) }, [f, cls, arm])
  return (
    <>
      <div className="toolbar">
        <div className="search">
          <Icon name="search" />
          <input aria-label="Search name or receipt number" placeholder="Search name or receipt number" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value, page: 1 })} />
        </div>
        <select aria-label="Term" value={f.term} onChange={(e) => setF({ ...f, term: e.target.value, page: 1 })}>
          <option value="">All terms</option>
          {data.terms.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <table>
        <thead><tr><th>No.</th><th>Student</th><th>Purpose</th><th>Total</th><th>Date</th><th></th></tr></thead>
        <tbody>{data.rows.map((r) => (
          <tr key={r.id}>
            <td>{String(r.number).padStart(4, '0')}</td><td>{r.student}</td><td>{r.purpose}</td>
            <td>₦{(r.total_kobo / 100).toLocaleString()}</td><td>{r.date}</td>
            <td><button onClick={() => onView(r)}>View</button></td>
          </tr>
        ))}</tbody>
      </table>
      {!data.total && <p>No receipts found.</p>}
      <Pagination page={f.page} pages={Math.max(1, Math.ceil(data.total / SIZE))} onGo={(page) => setF({ ...f, page })} />
    </>
  )
}
