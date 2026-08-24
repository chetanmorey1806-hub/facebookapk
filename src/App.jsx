import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import Header from './components/Header'
import Auth from './pages/Auth'
import Home from './pages/Home'
import Reels from './pages/Reels'
import Friends from './pages/Friends'
import Profile from './pages/Profile'
import Watch from './pages/Watch'
import Search from './pages/Search'
import Placeholder from './pages/Placeholder'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Shell() {
  const { currentUser } = useApp()
  if (!currentUser) return <Auth />

  return (
    <>
      <Header />
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/reels" element={<Reels />} />
        <Route path="/watch" element={<Watch />} />
        <Route path="/friends" element={<Friends />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/search" element={<Search />} />
        <Route path="/marketplace" element={<Placeholder title="Marketplace" icon="store" />} />
        <Route path="/groups" element={<Placeholder title="Groups" icon="group" />} />
        <Route path="/saved" element={<Placeholder title="Saved" icon="bookmark" />} />
        <Route path="/memories" element={<Placeholder title="Memories" icon="clock" />} />
        <Route path="/gaming" element={<Placeholder title="Gaming" icon="gaming" />} />
        <Route path="/settings" element={<Placeholder title="Settings & privacy" icon="gear" note="Use the account menu to switch theme, reset demo data, or log out." />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  )
}
