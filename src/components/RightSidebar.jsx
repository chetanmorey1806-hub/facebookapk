import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from './Icon'
import Avatar from './Avatar'

export default function RightSidebar() {
  const { currentUser, getUser, suggestions, sendFriendRequest, relationship } = useApp()
  const friends = (currentUser?.friends || []).map(getUser).filter(Boolean)

  return (
    <aside className="col-right">
      <div className="side-title row" style={{ justifyContent: 'space-between' }}>
        <span>People you may know</span>
      </div>
      {suggestions.slice(0, 4).map((u) => (
        <div key={u.id} className="side-item" style={{ alignItems: 'flex-start' }}>
          <Avatar user={u} size={40} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <Link to={`/profile/${u.id}`} className="bold">{u.name}</Link>
            <div className="small muted">{u.mutual} mutual friends</div>
            <button
              className={`btn ${relationship(u.id) === 'sent' ? '' : 'btn-primary'}`}
              style={{ marginTop: 6, padding: '6px 12px', fontSize: 14 }}
              onClick={() => sendFriendRequest(u.id)}
              disabled={relationship(u.id) === 'sent'}
            >
              <Icon name={relationship(u.id) === 'sent' ? 'check' : 'person'} size={14} />
              {relationship(u.id) === 'sent' ? 'Request sent' : 'Add friend'}
            </button>
          </div>
        </div>
      ))}
      {suggestions.length === 0 && <div className="side-item small muted">No suggestions right now</div>}

      <div className="divider" />
      <div className="side-title">Contacts</div>
      {friends.map((f) => (
        <Link key={f.id} to={`/profile/${f.id}`} className="side-item">
          <div style={{ position: 'relative' }}>
            <Avatar user={f} size={36} link={false} />
            <span style={{
              position: 'absolute', right: 0, bottom: 0, width: 10, height: 10, borderRadius: '50%',
              background: '#31a24c', border: '2px solid var(--card)',
            }} />
          </div>
          <span>{f.name}</span>
        </Link>
      ))}
      {friends.length === 0 && (
        <div className="side-item small muted">
          <Icon name="group" size={18} />&nbsp; No contacts yet — send a friend request!
        </div>
      )}
    </aside>
  )
}
