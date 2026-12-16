import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import { ForestIntro, SkyIntro, SkyMenu, Stub } from './pages/Areas'
import Me from './pages/me/Me'
import { OwnerForm, PetForm } from './pages/me/Forms'
import { Account, Display, Help, MemorySave, Notify, Privacy } from './pages/me/Settings'
import { KnowledgeArticle, KnowledgeList, LearnHome, ResourceDetail, ResourcesList, SavedPage, StoriesList, StoryArticle } from './pages/learn/Learn'

export default function App() {
  return (
    <div className="phone">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sky" element={<SkyIntro />} />
        <Route path="/sky/menu" element={<SkyMenu />} />
        <Route path="/sky/memory" element={<Stub title="回憶" note="第二批製作" />} />
        <Route path="/sky/places" element={<Stub title="地點" note="第二批製作" />} />
        <Route path="/sky/respite" element={<Stub title="喘息" note="第二批製作" />} />
        <Route path="/forest" element={<ForestIntro />} />
        <Route path="/forest/menu" element={<Stub title="規劃森林" note="第三批製作" />} />
        <Route path="/me" element={<Me />} />
        <Route path="/me/owner" element={<OwnerForm />} />
        <Route path="/me/pet/:petId" element={<PetForm />} />
        <Route path="/me/account" element={<Account />} />
        <Route path="/me/notify" element={<Notify />} />
        <Route path="/me/display" element={<Display />} />
        <Route path="/me/privacy" element={<Privacy />} />
        <Route path="/me/memory" element={<MemorySave />} />
        <Route path="/me/help" element={<Help />} />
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
