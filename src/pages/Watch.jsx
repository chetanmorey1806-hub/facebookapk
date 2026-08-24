import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { timeAgo, countLabel } from '../lib/storage'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'

function VideoBlock({ reel }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div style={{ position: 'relative' }}>
        <img src={reel.poster} alt="" style={{ width: '100%', maxHeight: 520, objectFit: 'cover' }} />
        <span className="reel-tag" style={{ position: 'absolute', top: 12, left: 12, fontSize: 12 }}>
          Preview · video source unreachable
        </span>
      </div>
    )
  }
  return (
    <video
      src={reel.video}
      poster={reel.poster || undefined}
      controls
      playsInline
      onError={() => setFailed(true)}
      style={{ width: '100%', maxHeight: 520, background: '#000' }}
    />
  )
}

export default function Watch() {
  const { db, getUser, currentUser, toggleReelLike } = useApp()

  return (
    <div className="page-wrap" style={{ padding: '16px', paddingTop: 'calc(var(--header-h) + 16px)' }}>
      <h1 style={{ marginTop: 0 }}>Video</h1>
      <div className="feed">
        {db.reels.map((r) => {
          const author = getUser(r.authorId)
          const liked = r.likes.includes(currentUser.id)
          return (
            <div className="card post" key={r.id}>
              <div className="post-head">
                <Avatar user={author} size={40} />
                <div style={{ flex: 1 }}>
                  <Link to={`/profile/${author?.id}`} className="bold">{author?.name}</Link>
                  <div className="small muted">{timeAgo(r.createdAt)} · <Icon name="globe" size={11} /></div>
                </div>
              </div>
              <div className="post-text">{r.caption}</div>
              <VideoBlock reel={r} />
              <div className="post-stats">
                <span className="small">{countLabel(r.likes.length)} likes</span>
                <span className="small">{r.comments.length} comments</span>
              </div>
              <div className="post-actions">
                <button className={`post-action${liked ? ' active' : ''}`} onClick={() => toggleReelLike(r.id)}>
                  <Icon name="like" size={18} /> Like
                </button>
                <Link className="post-action" to={`/reels#${r.id}`}><Icon name="comment" size={18} /> Comment</Link>
                <Link className="post-action" to={`/reels#${r.id}`}><Icon name="reels" size={18} /> Watch in Reels</Link>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
