import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from './Icon'
import Avatar from './Avatar'

const LINKS = [
  { to: '/friends', icon: 'group', label: 'Friends' },
  { to: '/reels', icon: 'reels', label: 'Reels' },
  { to: '/watch', icon: 'video', label: 'Video' },
  { to: '/marketplace', icon: 'store', label: 'Marketplace' },
  { to: '/groups', icon: 'group', label: 'Groups' },
  { to: '/saved', icon: 'bookmark', label: 'Saved' },
  { to: '/memories', icon: 'clock', label: 'Memories' },
  { to: '/gaming', icon: 'gaming', label: 'Gaming' },
]

export default function LeftSidebar() {
  const { currentUser, getUser } = useApp()
  const friends = (currentUser?.friends || []).slice(0, 6).map(getUser).filter(Boolean)

  return (
    <aside className="col-left">
      <Link to={`/profile/${currentUser.id}`} className="side-item">
        <Avatar user={currentUser} size={36} link={false} />
        <span>{currentUser.name}</span>
      </Link>
      {LINKS.map((l) => (
        <Link key={l.label} to={l.to} className="side-item">
          <span className="side-icon"><Icon name={l.icon} size={20} /></span>
          <span>{l.label}</span>
        </Link>
      ))}
      <div className="divider" />
      <div className="side-title">Your shortcuts</div>
      {friends.map((f) => (
        <Link key={f.id} to={`/profile/${f.id}`} className="side-item">
          <Avatar user={f} size={36} link={false} />
          <span>{f.name}</span>
        </Link>
      ))}
      {friends.length === 0 && <div className="side-item small muted">Add friends to see shortcuts</div>}
      <div className="divider" />
      <div className="small muted" style={{ padding: '8px' }}>
        Privacy · Terms · Advertising · Cookies · Meta © 2026
      </div>
    </aside>
  )
}
