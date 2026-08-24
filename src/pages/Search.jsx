import { Link, useSearchParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import PostCard from '../components/PostCard'

export default function Search() {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').toLowerCase()
  const { db, relationship, sendFriendRequest, mutualFriends } = useApp()

  const people = db.users.filter((u) => u.name.toLowerCase().includes(q))
  const posts = db.posts.filter((p) => (p.text || '').toLowerCase().includes(q))

  return (
    <div className="page-wrap" style={{ padding: '16px', paddingTop: 'calc(var(--header-h) + 16px)' }}>
      <h1 style={{ marginTop: 0 }}>Results for “{params.get('q')}”</h1>

      <div className="card" style={{ padding: 12, marginBottom: 16 }}>
        <h3 style={{ margin: '4px 8px 8px' }}>People</h3>
        {people.map((u) => (
          <div key={u.id} className="search-result">
            <Avatar user={u} size={60} />
            <div style={{ flex: 1 }}>
              <Link to={`/profile/${u.id}`} className="bold">{u.name}</Link>
              <div className="small muted">{mutualFriends(u.id)} mutual friends · {u.city}</div>
            </div>
            {relationship(u.id) === 'none' && (
              <button className="btn btn-primary" onClick={() => sendFriendRequest(u.id)}>
                <Icon name="person" size={14} /> Add friend
              </button>
            )}
            {relationship(u.id) === 'sent' && <span className="btn">Request sent</span>}
            {relationship(u.id) === 'friends' && <span className="btn"><Icon name="check" size={14} /> Friends</span>}
          </div>
        ))}
        {people.length === 0 && <div className="empty">No people found.</div>}
      </div>

      <div className="feed">
        {posts.map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </div>
  )
}
