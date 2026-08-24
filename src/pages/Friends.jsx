import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { timeAgo } from '../lib/storage'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'

const TABS = [
  { key: 'home', label: 'Home', icon: 'group' },
  { key: 'requests', label: 'Friend requests', icon: 'person' },
  { key: 'suggestions', label: 'Suggestions', icon: 'plus' },
  { key: 'all', label: 'All friends', icon: 'check' },
  { key: 'sent', label: 'Sent requests', icon: 'send' },
]

function PersonCard({ user, subtitle, actions }) {
  return (
    <div className="person-card">
      <Link to={`/profile/${user.id}`}><img className="cover" src={user.avatar} alt={user.name} /></Link>
      <div className="person-body">
        <Link to={`/profile/${user.id}`} className="bold">{user.name}</Link>
        {subtitle && <div className="small muted" style={{ marginTop: -4 }}>{subtitle}</div>}
        <div className="spacer" />
        {actions}
      </div>
    </div>
  )
}

export default function Friends() {
  const {
    currentUser, getUser, db, incomingRequests, suggestions, mutualFriends,
    acceptFriendRequest, declineFriendRequest, sendFriendRequest, cancelFriendRequest, unfriend, relationship,
  } = useApp()
  const [tab, setTab] = useState('home')

  const friends = (currentUser.friends || []).map(getUser).filter(Boolean)
  const sent = db.friendRequests.filter((r) => r.from === currentUser.id)

  const requestCards = incomingRequests.map((req) => {
    const u = getUser(req.from)
    if (!u) return null
    return (
      <PersonCard
        key={req.id}
        user={u}
        subtitle={`${mutualFriends(u.id)} mutual friends · ${timeAgo(req.createdAt)}`}
        actions={
          <>
            <button className="btn btn-primary btn-block" onClick={() => acceptFriendRequest(req.id)}>Confirm</button>
            <button className="btn btn-block" onClick={() => declineFriendRequest(req.id)}>Delete</button>
          </>
        }
      />
    )
  })

  const suggestionCards = suggestions.map((u) => (
    <PersonCard
      key={u.id}
      user={u}
      subtitle={`${u.mutual} mutual friends`}
      actions={
        relationship(u.id) === 'sent' ? (
          <button className="btn btn-block" onClick={() => cancelFriendRequest(u.id)}>Cancel request</button>
        ) : (
          <button className="btn btn-primary btn-block" onClick={() => sendFriendRequest(u.id)}>
            <Icon name="person" size={14} /> Add friend
          </button>
        )
      }
    />
  ))

  const friendCards = friends.map((u) => (
    <PersonCard
      key={u.id}
      user={u}
      subtitle={`${mutualFriends(u.id)} mutual friends`}
      actions={
        <>
          <Link className="btn btn-primary btn-block" to={`/profile/${u.id}`}>View profile</Link>
          <button className="btn btn-block" onClick={() => unfriend(u.id)}>Unfriend</button>
        </>
      }
    />
  ))

  const sentCards = sent.map((r) => {
    const u = getUser(r.to)
    if (!u) return null
    return (
      <PersonCard
        key={r.id}
        user={u}
        subtitle={`Sent ${timeAgo(r.createdAt)} ago`}
        actions={<button className="btn btn-block" onClick={() => cancelFriendRequest(u.id)}>Cancel request</button>}
      />
    )
  })

  const Section = ({ title, cards, empty, more }) => (
    <section style={{ marginBottom: 32 }}>
      <div className="section-head">
        <h2 style={{ fontSize: 20, margin: 0 }}>{title}</h2>
        {more && <button className="link" onClick={more.onClick}>{more.label}</button>}
      </div>
      {cards.length ? <div className="people-grid">{cards}</div> : <div className="empty">{empty}</div>}
    </section>
  )

  return (
    <div className="friends-layout">
      <aside className="friends-side">
        <h1 style={{ fontSize: 24, padding: '0 8px 12px' }}>Friends</h1>
        {TABS.map((t) => (
          <button
            key={t.key}
            className="side-item"
            style={{ width: '100%', background: tab === t.key ? 'var(--hover-strong)' : undefined }}
            onClick={() => setTab(t.key)}
          >
            <span className="side-icon"><Icon name={t.icon} size={18} /></span>
            <span>{t.label}</span>
            <span className="spacer" />
            {t.key === 'requests' && incomingRequests.length > 0 && (
              <span className="nav-badge" style={{ position: 'static' }}>{incomingRequests.length}</span>
            )}
          </button>
        ))}
      </aside>

      <main className="friends-main">
        <div className="tab-row">
          {TABS.map((t) => (
            <button key={t.key} className={`tab-chip${tab === t.key ? ' active' : ''}`} onClick={() => setTab(t.key)}>
              {t.label}{t.key === 'requests' && incomingRequests.length ? ` (${incomingRequests.length})` : ''}
            </button>
          ))}
        </div>

        {tab === 'home' && (
          <>
            <Section
              title={`Friend requests${incomingRequests.length ? ` (${incomingRequests.length})` : ''}`}
              cards={requestCards}
              empty="No new friend requests right now."
              more={incomingRequests.length ? { label: 'See all', onClick: () => setTab('requests') } : null}
            />
            <Section
              title="People you may know"
              cards={suggestionCards.slice(0, 8)}
              empty="You are already friends with everyone here 🎉"
              more={suggestions.length > 8 ? { label: 'See all', onClick: () => setTab('suggestions') } : null}
            />
          </>
        )}
        {tab === 'requests' && <Section title="Friend requests" cards={requestCards} empty="No pending requests." />}
        {tab === 'suggestions' && <Section title="People you may know" cards={suggestionCards} empty="No suggestions left." />}
        {tab === 'all' && <Section title={`All friends (${friends.length})`} cards={friendCards} empty="You have no friends yet — send a request!" />}
        {tab === 'sent' && <Section title="Sent requests" cards={sentCards} empty="You haven't sent any requests." />}
      </main>
    </div>
  )
}
