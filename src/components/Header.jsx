import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from './Icon'
import Avatar from './Avatar'
import { timeAgo } from '../lib/storage'

const TABS = [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/watch', icon: 'video', label: 'Watch' },
  { to: '/reels', icon: 'reels', label: 'Reels' },
  { to: '/marketplace', icon: 'store', label: 'Marketplace' },
  { to: '/friends', icon: 'group', label: 'Friends' },
]

export default function Header() {
  const { currentUser, logout, theme, setTheme, incomingRequests, myNotifications, markNotificationsRead, getUser, db, hardReset } = useApp()
  const [openMenu, setOpenMenu] = useState(null) // 'account' | 'notif' | 'msg'
  const [query, setQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const navigate = useNavigate()
  const searchRef = useRef(null)

  const unread = myNotifications.filter((n) => !n.read).length
  const results = query.trim()
    ? db.users.filter((u) => u.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
    : []

  useEffect(() => {
    const close = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowSearch(false) }
    window.addEventListener('mousedown', close)
    return () => window.removeEventListener('mousedown', close)
  }, [])

  const toggle = (name) => {
    setOpenMenu((m) => (m === name ? null : name))
    if (name === 'notif' && openMenu !== 'notif') setTimeout(markNotificationsRead, 1200)
  }

  return (
    <header className="header">
      <div className="header-left">
        <Link to="/" aria-label="Facebook">
          <svg className="fb-logo" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="#1877F2" /><path fill="#fff" d="M25 18.1a7 7 0 1 0-8.1 6.9v-4.9h-1.8v-2h1.8v-1.5c0-1.8 1-2.8 2.7-2.8.8 0 1.6.14 1.6.14v1.7h-.9c-.9 0-1.2.56-1.2 1.14V18h2l-.32 2h-1.7v4.9A7 7 0 0 0 25 18.1z" /></svg>
        </Link>
        <div className="search-pill" ref={searchRef} style={{ position: 'relative' }}>
          <Icon name="search" size={16} />
          <input
            placeholder="Search Facebook"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowSearch(true) }}
            onFocus={() => setShowSearch(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); setShowSearch(false) }
            }}
          />
          {showSearch && results.length > 0 && (
            <div className="dropdown" style={{ left: 0, right: 'auto', width: 300, top: 46 }}>
              {results.map((u) => (
                <Link key={u.id} to={`/profile/${u.id}`} className="dd-item" onClick={() => setShowSearch(false)}>
                  <Avatar user={u} size={36} link={false} />
                  <div>
                    <div className="bold">{u.name}</div>
                    <div className="small muted">{u.city}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <nav className="header-center">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} className={({ isActive }) => `nav-tab${isActive ? ' active' : ''}`} title={t.label}>
            <Icon name={t.icon} size={26} />
            {t.to === '/friends' && incomingRequests.length > 0 && <span className="nav-badge">{incomingRequests.length}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="header-right">
        <button className="icon-btn hide-mobile" title="Menu" onClick={() => navigate('/friends')}>
          <Icon name="menu" size={20} />
        </button>
        <div style={{ position: 'relative' }}>
          <button className="icon-btn" title="Messenger" onClick={() => toggle('msg')}>
            <Icon name="messenger" size={20} />
          </button>
        </div>
        <div style={{ position: 'relative' }}>
          <button className="icon-btn" title="Notifications" onClick={() => toggle('notif')}>
            <Icon name="bell" size={20} />
            {unread > 0 && <span className="nav-badge" style={{ top: -2, right: -2 }}>{unread}</span>}
          </button>
        </div>
        <button className="me-pill" onClick={() => toggle('account')}>
          <Avatar user={currentUser} size={40} link={false} />
        </button>
      </div>

      {openMenu && <div className="overlay-catch" onClick={() => setOpenMenu(null)} />}

      {openMenu === 'notif' && (
        <div className="dropdown">
          <div className="dd-title">Notifications</div>
          {myNotifications.length === 0 && <div className="empty small">No notifications yet</div>}
          {myNotifications.map((n) => {
            const from = getUser(n.from)
            return (
              <Link key={n.id} to={n.link || '/'} className={`dd-item${n.read ? '' : ' unread'}`} onClick={() => setOpenMenu(null)}>
                <Avatar user={from} size={48} link={false} />
                <div>
                  <div><span className="bold">{from?.name}</span> {n.text}</div>
                  <div className="small" style={{ color: 'var(--fb-blue)' }}>{timeAgo(n.createdAt)}</div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {openMenu === 'msg' && (
        <div className="dropdown">
          <div className="dd-title">Chats</div>
          {(currentUser?.friends || []).slice(0, 8).map((id) => {
            const f = getUser(id)
            return (
              <Link key={id} to={`/profile/${id}`} className="dd-item" onClick={() => setOpenMenu(null)}>
                <Avatar user={f} size={48} link={false} />
                <div>
                  <div className="bold">{f?.name}</div>
                  <div className="small muted">Say hi to {f?.firstName} 👋</div>
                </div>
              </Link>
            )
          })}
          {(currentUser?.friends || []).length === 0 && <div className="empty small">Add friends to start chatting</div>}
        </div>
      )}

      {openMenu === 'account' && (
        <div className="dropdown">
          <Link to={`/profile/${currentUser.id}`} className="dd-item" onClick={() => setOpenMenu(null)}>
            <Avatar user={currentUser} size={52} link={false} />
            <div>
              <div className="bold" style={{ fontSize: 17 }}>{currentUser.name}</div>
              <div className="small muted">See your profile</div>
            </div>
          </Link>
          <div className="divider" />
          <button className="dd-item" onClick={() => { setTheme(theme === 'dark' ? 'light' : 'dark'); setOpenMenu(null) }}>
            <span className="side-icon"><Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} /></span>
            <span className="bold">{theme === 'dark' ? 'Switch to light mode' : 'Dark mode'}</span>
          </button>
          <Link to="/settings" className="dd-item" onClick={() => setOpenMenu(null)}>
            <span className="side-icon"><Icon name="gear" size={18} /></span>
            <span className="bold">Settings & privacy</span>
          </Link>
          <button className="dd-item" onClick={() => { if (confirm('Reset all demo data? This clears every account and post.')) hardReset() }}>
            <span className="side-icon"><Icon name="clock" size={18} /></span>
            <span className="bold">Reset demo data</span>
          </button>
          <button className="dd-item" onClick={() => { logout(); setOpenMenu(null) }}>
            <span className="side-icon"><Icon name="logout" size={18} /></span>
            <span className="bold">Log Out</span>
          </button>
        </div>
      )}
    </header>
  )
}
