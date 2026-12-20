import { useEffect, useState } from 'react'
import '@fontsource/poppins/400.css'
import '@fontsource/poppins/600.css'
import Sidebar from './components/Sidebar'
import NewReceipt from './screens/NewReceipt/NewReceipt'
import Records from './screens/Records/Records'
import Settings from './screens/Settings/Settings'
import Toast from './components/Toast'
import './styles.css'

const screens = { 'New receipt': NewReceipt, Records, Settings }

export default function App() {
  const [page, setPage] = useState('New receipt')
  const [visit, setVisit] = useState(0)
  const [school, setSchool] = useState({})
  const loadSchool = () => window.api.getSettings().then(setSchool)
  useEffect(() => { loadSchool() }, [])
  useEffect(() => { if (school.name) document.title = school.name }, [school.name])
  const Screen = screens[page]
  return (
    <div className="app">
      <Sidebar items={Object.keys(screens)} current={page} logo={school.logo} name={school.name}
        onPick={(p) => { setPage(p); setVisit(visit + 1) }} />
      <main><Screen key={visit} onSaved={loadSchool} /></main>
      <Toast />
    </div>
  )
}
