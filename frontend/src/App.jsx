import { useEffect } from 'react'
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from './store/useStore.js'
import { useUI } from './store/useUI.js'
import { bindUI } from './components/ui.jsx'
import { ACCENTS } from './lib/format.js'
import { setLang, useLang } from './lib/i18n.js'
import { setNav } from './lib/nav.js'
import { useWakeLock } from './lib/wakelock.js'
import { wakeAudio } from './lib/sound.js'
import Icon from './components/Icon.jsx'
import TabBar from './components/TabBar.jsx'
import SideNav from './components/SideNav.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Modals from './components/Modals.jsx'
import Import from './views/Import.jsx'
import Toast from './components/Toast.jsx'
import RestTimer from './components/RestTimer.jsx'
import Login from './views/Login.jsx'
import HubOpening from './views/HubOpening.jsx'
import { HUB } from './lib/hub.js'
import Home from './views/Home.jsx'
import Plan from './views/Plan.jsx'
import RoutineEdit from './views/RoutineEdit.jsx'
import Workout from './views/Workout.jsx'
import Stats from './views/Stats.jsx'
import History from './views/History.jsx'
import Library from './views/Library.jsx'
import Settings from './views/Settings.jsx'
import Admin from './views/Admin.jsx'

bindUI(useUI)   // lets the shared controls open sheets without importing the store at module scope

function applyPrefs(theme, accent) {
  const de = document.documentElement
  de.dataset.theme = theme === 'light' ? 'light' : 'dark'
  de.dataset.accent = ACCENTS[accent] ? accent : 'lime'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.content = de.dataset.theme === 'light' ? '#f2f2f7' : '#000000'
}

function Shell() {
  const navigate = useNavigate()
  const loc = useLocation()
  const { S, user, ready, hub } = useStore()
  const isGuest = useStore(s => s.isGuest())
  const langV = useLang()   // re-renders the whole shell when the language (pack) changes
  useEffect(() => { setNav(navigate) }, [navigate])
  useEffect(() => { applyPrefs(S.theme, S.accent) }, [S.theme, S.accent])
  // setLang coerces to ONLY_LANG when the build ships one, so a profile that stored another
  // language before this build existed comes back in the right one rather than being obeyed.
  useEffect(() => { setLang(S.lang || 'fr') }, [S.lang])
  useEffect(() => { document.documentElement.lang = S.lang || 'en' }, [langV, S.lang])
  // every tab/route change starts at the top of the page
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  // bound to the workout, not to the route — checking Stats mid-session keeps the screen on
  useWakeLock(!!S.active && S.keepAwake !== false)
  // A rest that was running when iOS reloaded the app picks up where it is (lib/rest.js).
  useEffect(() => { if (S.active) useUI.getState().resumeRest() }, [S.active && S.active.id])
  // Every tap of a session keeps the sound awake for the beep that ends the next rest, which a
  // timer cannot wake on its own on an iPhone (lib/sound.js).
  useEffect(() => {
    if (!S.active || S.sound === false) return
    document.addEventListener('touchend', wakeAudio, { capture: true, passive: true })
    document.addEventListener('click', wakeAudio, { capture: true, passive: true })
    return () => {
      document.removeEventListener('touchend', wakeAudio, { capture: true })
      document.removeEventListener('click', wakeAudio, { capture: true })
    }
  }, [!!S.active, S.sound])

  // Behind the hub, the copy on this device may be someone else's until boot has said otherwise.
  const authed = HUB ? user && !hub : user || isGuest
  if (!ready && (HUB || !authed)) return (
    <div id="app">
      <div style={{ paddingTop: '44vh', display: 'flex', justifyContent: 'center', fontSize: 34, color: 'var(--label-3)' }}>
        <Icon name="dumbbell" />
      </div>
    </div>
  )

  return (
    <>
      {/* keyed on the route: a view that throws is contained, and switching tabs
          re-mounts the boundary, so the tab bar is always a way out */}
      <div id="app" className="vfade" key={loc.pathname}>
        <ErrorBoundary>
          {!authed ? (HUB ? <HubOpening /> : <Login />) : (
            <Routes>
              <Route path="/home" element={<Home />} />
              <Route path="/plan" element={<Plan />} />
              <Route path="/plan/r/:id" element={<RoutineEdit />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/stats" element={<Stats />} />
              <Route path="/history" element={<History />} />
              <Route path="/library" element={<Library />} />
              <Route path="/settings" element={<Settings />} />
              {/* A Shortcut handing over what the watch measured — see views/Import.jsx.
                  "/i" is the same route under a name short enough to type by hand: the URL
                  goes into the Open URL action on a phone, and pasting into that field is
                  the step people get stuck on. */}
              <Route path="/import" element={<Import />} />
              <Route path="/i" element={<Import />} />
              <Route path="/admin" element={user?.admin ? <Admin /> : <Navigate to="/home" replace />} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          )}
        </ErrorBoundary>
      </div>
      <TabBar />
      <SideNav />
      <RestTimer />
      <Modals />
      <Toast />
    </>
  )
}

export default function App() {
  const boot = useStore(s => s.boot)
  useEffect(() => { boot() }, [boot])
  return <HashRouter><Shell /></HashRouter>
}
