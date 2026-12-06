import { HashRouter, Route, Routes } from 'react-router-dom'
import { FontSizeEffect, initFontSize } from './fontSize'
import { Welcome } from '../screens/Welcome'
import { Home } from '../screens/Home'
import { Session } from '../screens/Session'
import { SessionResult } from '../screens/SessionResult'
import { LightPath } from '../screens/LightPath'
import { VerseCard } from '../screens/VerseCard'
import { VerseAdd } from '../screens/VerseAdd'
import { Recommended } from '../screens/Recommended'
import { Settings } from '../screens/Settings'

void initFontSize()

export function App() {
  return (
    <HashRouter>
      <FontSizeEffect />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/session" element={<Session />} />
        <Route path="/session/result" element={<SessionResult />} />
        <Route path="/path" element={<LightPath />} />
        <Route path="/verse/:id" element={<VerseCard />} />
        <Route path="/add" element={<VerseAdd />} />
        <Route path="/recommended" element={<Recommended />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </HashRouter>
  )
}
