import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import SectionPage from './pages/SectionPage'
import Navigate from './pages/Navigate'
import Journey, { JourneyPlan } from './pages/Journey'
import Bag from './pages/Bag'
import Me from './pages/me/Me'
import { OwnerForm, PetForm } from './pages/me/Forms'
import { Account, DataCenter, Display, Notify, Privacy, Support } from './pages/me/Settings'
import { KnowledgeArticle, KnowledgeList, LearnHome, ResourceDetail, ResourcesList, SavedPage, StoriesList, StoryArticle } from './pages/learn/Learn'

export default function App() {
  return (
    <div className="phone">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/s/:sectionId/:subId" element={<SectionPage />} />
        <Route path="/navigate" element={<Navigate />} />
        <Route path="/journey" element={<Journey />} />
        <Route path="/journey/plan" element={<JourneyPlan />} />
        <Route path="/bag" element={<Bag />} />
        <Route path="/me" element={<Me />} />
        <Route path="/me/owner" element={<OwnerForm />} />
        <Route path="/me/pet/:petId" element={<PetForm />} />
        <Route path="/me/account" element={<Account />} />
        <Route path="/me/notify" element={<Notify />} />
        <Route path="/me/display" element={<Display />} />
        <Route path="/me/privacy" element={<Privacy />} />
        <Route path="/me/support" element={<Support />} />
        <Route path="/me/data" element={<DataCenter />} />
        <Route path="/learn" element={<LearnHome />} />
        <Route path="/learn/saved" element={<SavedPage />} />
        <Route path="/learn/knowledge" element={<KnowledgeList />} />
        <Route path="/learn/knowledge/:id" element={<KnowledgeArticle />} />
        <Route path="/learn/stories" element={<StoriesList />} />
        <Route path="/learn/stories/:id" element={<StoryArticle />} />
        <Route path="/learn/resources" element={<ResourcesList />} />
        <Route path="/learn/resources/:id" element={<ResourceDetail />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
