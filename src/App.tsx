import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import SectionPage from './pages/SectionPage'

export default function App() {
  return (
    <div className="phone">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s/:sectionId/:subId" element={<SectionPage />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
