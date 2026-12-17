// Temporary: the real layout comes after the client approves the design.
export default function ViewReceipt({ receipt }) {
  return <p>Receipt {String(receipt.number).padStart(4, '0')} for {receipt.student}. Layout coming soon.</p>
}
