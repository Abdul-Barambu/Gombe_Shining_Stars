import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import ReceiptPaper, { fromRecord, printReceipt } from '../../components/ReceiptPaper'

export default function ViewReceipt({ receipt }) {
  const [school, setSchool] = useState(null)
  useEffect(() => { window.api.getSettings().then(setSchool) }, [])
  if (!school) return null
  return (
    <div className="paperwrap">
      <ReceiptPaper school={school} data={fromRecord(receipt)} />
      <button className="primary printbtn" onClick={() => printReceipt(school.paper)}><Icon name="backup" />Print again</button>
    </div>
  )
}
