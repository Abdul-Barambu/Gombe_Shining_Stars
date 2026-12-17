import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import Sections from './Sections'
import Classes from './Classes'
import Arms from './Arms'
import ReceiptList from './ReceiptList'
import ViewReceipt from './ViewReceipt'

export default function Records() {
  const [classes, setClasses] = useState([])
  const [at, setAt] = useState({})
  useEffect(() => { window.api.listClasses().then(setClasses) }, [])
  const { section, cls, arm, receipt } = at
  const back = () => setAt(receipt ? { section, cls, arm }
    : arm !== undefined ? (cls.arms ? { section, cls } : { section })
    : cls ? { section } : {})
  let view
  if (!section) view = <Sections onPick={(s) => setAt({ section: s })} />
  else if (!cls) view = <Classes list={classes.filter((c) => c.section === section)}
    onPick={(c) => setAt({ section, cls: c, arm: c.arms ? undefined : '' })} />
  else if (arm === undefined) view = <Arms cls={cls} onPick={(a) => setAt({ section, cls, arm: a })} />
  else if (!receipt) view = <ReceiptList cls={cls} arm={arm} onView={(r) => setAt({ ...at, receipt: r })} />
  else view = <ViewReceipt receipt={receipt} />
  return (
    <>
      <h1>Records</h1>
      <div className="crumbs">
        {section && <button className="round" aria-label="Back" onClick={back}><Icon name="back" /></button>}
        <strong>{[section || 'Choose a section', cls?.name, arm].filter(Boolean).join(' › ')}</strong>
      </div>
      {view}
    </>
  )
}
