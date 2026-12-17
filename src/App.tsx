import Props from './pages/props/Props'
import { RiteHome, RiteLearn, RiteThink, RiteFind, RiteMap, RiteDetail, RiteWrite, RitePrep, RiteArrive, RiteCall, RiteRecord, RiteView, RiteCard, RiteHelp } from './pages/rite/Rite'
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import Home from './pages/Home'
import { ForestIntro, SkyIntro, SkyMenu } from './pages/Areas'
import { ForestAssess, ForestMenu } from './pages/forest/Forest'
import { HospitalDetail, MedArrive, MedCall, MedCard, MedFind, MedHome, MedMap, MedPrep, MedRecord, MedView } from './pages/forest/Med'
import { SkyCard, SkyEdit, SkyList } from './pages/sky/Sky'
import Me from './pages/me/Me'
import { OwnerForm, PetForm } from './pages/me/Forms'
import { Account, Display, Help, MemorySave, Notify, Privacy } from './pages/me/Settings'
import { KnowledgeArticle, KnowledgeList, LearnHome, ResourceDetail, ResourcesList, SavedPage, StoriesList, StoryArticle } from './pages/learn/Learn'

const GoRedirect = () => { const { pid } = useParams(); const p = useLocation().pathname.replace(/\/go\/.*/, ''); return <Navigate to={`${p}/arrive/${pid}`} replace /> }
export default function App() {
  return (
    <div className="phone">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/sky" element={<SkyIntro />} />
        <Route path="/sky/menu" element={<SkyMenu />} />
        <Route path="/sky/card/:pid" element={<SkyCard />} />
        <Route path="/sky/:kind" element={<SkyList />} />
        <Route path="/sky/:kind/edit/:id" element={<SkyEdit />} />
        <Route path="/forest" element={<ForestIntro />} />
        <Route path="/forest/menu" element={<ForestMenu />} />
        <Route path="/forest/pet" element={<Navigate to="/forest/menu" replace />} />
        <Route path="/forest/status" element={<Navigate to="/forest/menu" replace />} />
        <Route path="/forest/assess" element={<ForestAssess />} />
        <Route path="/forest/med" element={<MedHome />} />
        <Route path="/forest/med/find" element={<MedFind />} />
        <Route path="/forest/med/map" element={<MedMap />} />
        <Route path="/forest/med/h/:hid" element={<HospitalDetail />} />
        <Route path="/forest/med/prep/:pid" element={<MedPrep />} />
        <Route path="/forest/med/go/:pid" element={<GoRedirect />} />
        <Route path="/forest/med/arrive/:pid" element={<MedArrive />} />
        <Route path="/forest/med/record/:pid" element={<MedRecord />} />
        <Route path="/forest/med/view/:pid" element={<MedView />} />
        <Route path="/forest/med/card/:pid" element={<MedCard />} />
        <Route path="/forest/care" element={<MedHome />} />
        <Route path="/forest/care/find" element={<MedFind />} />
        <Route path="/forest/care/map" element={<MedMap />} />
        <Route path="/forest/care/h/:hid" element={<HospitalDetail />} />
        <Route path="/forest/care/prep/:pid" element={<MedPrep />} />
        <Route path="/forest/care/go/:pid" element={<GoRedirect />} />
        <Route path="/forest/care/arrive/:pid" element={<MedArrive />} />
        <Route path="/forest/care/call/:pid" element={<MedCall />} />
        <Route path="/forest/care/record/:pid" element={<MedRecord />} />
        <Route path="/forest/care/view/:pid" element={<MedView />} />
        <Route path="/forest/care/card/:pid" element={<MedCard />} />
        <Route path="/forest/rite" element={<RiteHome />} />
        <Route path="/forest/rite/learn" element={<RiteLearn />} />
        <Route path="/forest/rite/think" element={<RiteThink />} />
        <Route path="/forest/rite/find" element={<RiteFind />} />
        <Route path="/forest/rite/map" element={<RiteMap />} />
        <Route path="/forest/rite/h/:hid" element={<RiteDetail />} />
        <Route path="/forest/rite/write/:pid" element={<RiteWrite />} />
        <Route path="/forest/rite/prep/:pid" element={<RitePrep />} />
        <Route path="/forest/rite/go/:pid" element={<GoRedirect />} />
        <Route path="/forest/rite/arrive/:pid" element={<RiteArrive />} />
        <Route path="/forest/rite/call/:pid" element={<RiteCall />} />
        <Route path="/forest/rite/record/:pid" element={<RiteRecord />} />
        <Route path="/forest/rite/view/:pid" element={<RiteView />} />
        <Route path="/forest/rite/card/:pid" element={<RiteCard />} />
        <Route path="/forest/rite/help" element={<RiteHelp />} />
        <Route path="/props" element={<Props />} />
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
