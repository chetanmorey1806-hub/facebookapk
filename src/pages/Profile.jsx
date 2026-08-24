import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { fileToDataUrl } from '../lib/storage'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'
import PostCard from '../components/PostCard'
import Composer from '../components/Composer'

function EditProfileModal({ user, onClose }) {
  const { updateProfile } = useApp()
  const [form, setForm] = useState({
    firstName: user.firstName, lastName: user.lastName, bio: user.bio || '',
    work: user.work || '', city: user.city || '', studiedAt: user.studiedAt || '',
    avatar: user.avatar, cover: user.cover,
  })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const pick = (k) => async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await fileToDataUrl(file)
    setForm((f) => ({ ...f, [k]: url }))
  }

  return (
    <Modal
      title="Edit profile"
      onClose={onClose}
      footer={<button className="btn btn-primary btn-block" onClick={() => { updateProfile(form); onClose() }}>Save</button>}
    >
      <div className="row gap12" style={{ marginBottom: 12 }}>
        <img className="round" src={form.avatar} alt="" style={{ width: 72, height: 72 }} />
        <label className="btn">Change photo<input type="file" accept="image/*" hidden onChange={pick('avatar')} /></label>
        <label className="btn">Change cover<input type="file" accept="image/*" hidden onChange={pick('cover')} /></label>
      </div>
      <div className="name-row">
        <input className="auth-input" value={form.firstName} onChange={set('firstName')} placeholder="First name" />
        <input className="auth-input" value={form.lastName} onChange={set('lastName')} placeholder="Surname" />
      </div>
      <input className="auth-input" value={form.bio} onChange={set('bio')} placeholder="Bio" />
      <input className="auth-input" value={form.work} onChange={set('work')} placeholder="Works at" />
      <input className="auth-input" value={form.city} onChange={set('city')} placeholder="Lives in" />
      <input className="auth-input" value={form.studiedAt} onChange={set('studiedAt')} placeholder="Studied at" />
    </Modal>
  )
}

export default function Profile() {
  const { id } = useParams()
  const {
    getUser, currentUser, db, relationship, mutualFriends,
    sendFriendRequest, cancelFriendRequest, acceptFriendRequest, unfriend,
  } = useApp()
  const [tab, setTab] = useState('posts')
  const [editing, setEditing] = useState(false)

  const user = getUser(id) || currentUser
  const isMe = user.id === currentUser.id
  const rel = relationship(user.id)
  const posts = db.posts.filter((p) => p.authorId === user.id)
  const reels = db.reels.filter((r) => r.authorId === user.id)
  const photos = posts.filter((p) => p.image).map((p) => p.image)
  const friends = (user.friends || []).map(getUser).filter(Boolean)
  const incoming = db.friendRequests.find((r) => r.from === user.id && r.to === currentUser.id)

  const FriendButton = () => {
    if (isMe) return <button className="btn btn-primary" onClick={() => setEditing(true)}><Icon name="gear" size={16} /> Edit profile</button>
    if (rel === 'friends') return (
      <>
        <button className="btn" onClick={() => unfriend(user.id)}><Icon name="check" size={16} /> Friends</button>
        <button className="btn btn-primary"><Icon name="messenger" size={16} /> Message</button>
      </>
    )
    if (rel === 'sent') return <button className="btn" onClick={() => cancelFriendRequest(user.id)}><Icon name="clock" size={16} /> Cancel request</button>
    if (rel === 'incoming') return (
      <button className="btn btn-primary" onClick={() => acceptFriendRequest(incoming.id)}>
        <Icon name="person" size={16} /> Confirm request
      </button>
    )
    return <button className="btn btn-primary" onClick={() => sendFriendRequest(user.id)}><Icon name="person" size={16} /> Add friend</button>
  }

  return (
    <div style={{ paddingTop: 'var(--header-h)' }}>
      <div className="profile-top">
        <div className="profile-inner">
          <img className="cover-photo" src={user.cover} alt="Cover" />
          <div className="profile-id">
            <img className="profile-avatar" src={user.avatar} alt={user.name} />
            <div style={{ flex: 1, paddingBottom: 8 }}>
              <h1 style={{ margin: 0, fontSize: 32 }}>{user.name}</h1>
              <div className="muted bold">
                {friends.length} friends{!isMe && ` · ${mutualFriends(user.id)} mutual`}
              </div>
              <div className="row gap8" style={{ marginTop: 6 }}>
                {friends.slice(0, 6).map((f) => (
                  <Link key={f.id} to={`/profile/${f.id}`}>
                    <img className="round" src={f.avatar} alt={f.name} style={{ width: 32, height: 32, border: '2px solid var(--card)' }} />
                  </Link>
                ))}
              </div>
            </div>
            <div className="row gap8" style={{ paddingBottom: 8, flexWrap: 'wrap' }}><FriendButton /></div>
          </div>
          <div className="profile-tabs">
            {['posts', 'about', 'friends', 'photos', 'reels'].map((t) => (
              <button key={t} className={`profile-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
                {t[0].toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="profile-body">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 16 }}>
            <h3 style={{ margin: '0 0 8px' }}>Intro</h3>
            {user.bio && <div style={{ textAlign: 'center', marginBottom: 10 }}>{user.bio}</div>}
            {user.work && <div className="info-row"><Icon name="store" size={18} className="muted" /> Works at <b>{user.work}</b></div>}
            {user.city && <div className="info-row"><Icon name="home" size={18} className="muted" /> Lives in <b>{user.city}</b></div>}
            {user.studiedAt && <div className="info-row"><Icon name="bookmark" size={18} className="muted" /> Studied at <b>{user.studiedAt}</b></div>}
            <div className="info-row"><Icon name="clock" size={18} className="muted" /> Joined {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
            {isMe && <button className="btn btn-block" style={{ marginTop: 10 }} onClick={() => setEditing(true)}>Edit details</button>}
          </div>

          <div className="card" style={{ padding: 16 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Photos</h3>
              <button className="link" onClick={() => setTab('photos')}>See all photos</button>
            </div>
            {photos.length ? (
              <div className="photo-grid" style={{ marginTop: 10 }}>
                {photos.slice(0, 9).map((p, i) => <img key={i} src={p} alt="" />)}
              </div>
            ) : <div className="small muted" style={{ marginTop: 8 }}>No photos yet</div>}
          </div>

          <div className="card" style={{ padding: 16 }}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Friends</h3>
              <button className="link" onClick={() => setTab('friends')}>See all friends</button>
            </div>
            <div className="small muted">{friends.length} friends</div>
            <div className="photo-grid" style={{ marginTop: 10, gap: 8 }}>
              {friends.slice(0, 9).map((f) => (
                <Link key={f.id} to={`/profile/${f.id}`} className="friend-mini">
                  <img src={f.avatar} alt={f.name} />
                  <div className="small bold" style={{ marginTop: 4 }}>{f.firstName}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {tab === 'posts' && (
            <>
              {isMe && <Composer />}
              {posts.map((p) => <PostCard key={p.id} post={p} />)}
              {posts.length === 0 && <div className="card empty">No posts yet.</div>}
            </>
          )}

          {tab === 'about' && (
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>About</h3>
              <div className="info-row"><Icon name="person" size={18} /> {user.name}</div>
              <div className="info-row"><Icon name="messenger" size={18} /> {user.email}</div>
              <div className="info-row"><Icon name="store" size={18} /> {user.work || '—'}</div>
              <div className="info-row"><Icon name="home" size={18} /> {user.city || '—'}</div>
              <div className="info-row"><Icon name="clock" size={18} /> Born {user.dob}</div>
              <div className="info-row"><Icon name="feeling" size={18} /> {user.gender}</div>
            </div>
          )}

          {tab === 'friends' && (
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>Friends · {friends.length}</h3>
              <div className="people-grid">
                {friends.map((f) => (
                  <Link key={f.id} to={`/profile/${f.id}`} className="row gap8" style={{ padding: 8, borderRadius: 8 }}>
                    <img className="round" src={f.avatar} alt="" style={{ width: 60, height: 60 }} />
                    <div>
                      <div className="bold">{f.name}</div>
                      <div className="small muted">{mutualFriends(f.id)} mutual</div>
                    </div>
                  </Link>
                ))}
                {friends.length === 0 && <div className="empty">No friends yet.</div>}
              </div>
            </div>
          )}

          {tab === 'photos' && (
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>Photos</h3>
              {photos.length ? (
                <div className="photo-grid">{photos.map((p, i) => <img key={i} src={p} alt="" />)}</div>
              ) : <div className="empty">No photos yet.</div>}
            </div>
          )}

          {tab === 'reels' && (
            <div className="card" style={{ padding: 16 }}>
              <h3 style={{ marginTop: 0 }}>Reels</h3>
              {reels.length ? (
                <div className="photo-grid">
                  {reels.map((r) => (
                    <Link key={r.id} to={`/reels#${r.id}`} style={{ position: 'relative' }}>
                      <img src={r.poster} alt="" style={{ aspectRatio: '9/16', objectFit: 'cover', width: '100%' }} />
                      <span style={{ position: 'absolute', top: 6, right: 6, color: '#fff' }}><Icon name="reels" size={16} /></span>
                    </Link>
                  ))}
                </div>
              ) : <div className="empty">No reels yet.</div>}
            </div>
          )}
        </div>
      </div>

      {editing && <EditProfileModal user={currentUser} onClose={() => setEditing(false)} />}
    </div>
  )
}
