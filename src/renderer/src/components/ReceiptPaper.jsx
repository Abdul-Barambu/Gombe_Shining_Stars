export const pad = (n) => String(n).padStart(4, '0')
export const dmy = (d) => d.split('-').reverse().join('/')
export const naira = (n) => '₦' + Number(n).toLocaleString('en-NG')

export const fromRecord = (r) => ({
  number: r.number, date: r.date, student: r.student, className: r.class + r.arm,
  purpose: r.purpose, total: r.total_kobo / 100, term: `${r.term}, ${r.session}`
})

export function printReceipt(paper) {
  const style = document.createElement('style')
  style.textContent = `@page { size: ${paper}; margin: 10mm }`
  document.head.appendChild(style)
  window.print()
  style.remove()
}

export default function ReceiptPaper({ school, data }) {
  const line = (label, value) => <div className="line"><span>{label}</span><strong>{value}</strong></div>
  return (
    <div className="paper">
      <div className="head">
        {school.logo && <img src={school.logo} alt="" />}
        <div>
          <h2>{school.name}</h2>
          <div>{school.address}</div>
          {school.phone && <div>{school.phone}</div>}
        </div>
      </div>
      <div className="meta"><strong>RECEIPT No. {pad(data.number)}</strong><span>Date: {dmy(data.date)}</span></div>
      {line('Name', data.student)}
      {line('Class', data.className)}
      {line('Term', data.term)}
      {line('Purpose of payment', data.purpose)}
      <div className="line total"><span>TOTAL</span><span>{naira(data.total)}</span></div>
      <div className="sign">Signature / stamp</div>
    </div>
  )
}
