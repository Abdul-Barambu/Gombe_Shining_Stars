import { useEffect, useState } from 'react'

export const notify = (text, error = false) =>
  window.dispatchEvent(new CustomEvent('notify', { detail: { text, error } }))

export default function Toast() {
  const [toast, setToast] = useState(null)
  useEffect(() => {
    let timer
    const show = (e) => {
      clearTimeout(timer)
      setToast({ ...e.detail, id: Date.now() })
      timer = setTimeout(() => setToast(null), 3000)
    }
    window.addEventListener('notify', show)
    return () => { window.removeEventListener('notify', show); clearTimeout(timer) }
  }, [])
  return (
    <div role="status">
      {toast && <div className={toast.error ? 'toast bad' : 'toast'} key={toast.id}><span>{toast.error ? '!' : '✓'}</span>{toast.text}</div>}
    </div>
  )
}
