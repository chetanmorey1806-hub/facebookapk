import { useEffect, useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { timeAgo, countLabel, fileToDataUrl } from '../lib/storage'
import { makeReelArt } from '../lib/avatar'
import Icon from '../components/Icon'
import Avatar from '../components/Avatar'
import Modal from '../components/Modal'

function CreateReelModal({ onClose }) {
  const { createReel } = useApp()
  const [video, setVideo] = useState(null)
  const [caption, setCaption] = useState('')
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 12 * 1024 * 1024) {
      alert('Please choose a video under 12MB — larger files will not fit in browser storage.')
      return
    }
    setBusy(true)
    setVideo(await fileToDataUrl(file))
    setBusy(false)
  }

  return (
    <Modal
      title="Create reel"
      onClose={onClose}
      footer={
        <button
          className="btn btn-primary btn-block"
          disabled={!video}
          onClick={() => {
            createReel({ video, caption: caption.trim() || 'My new reel 🎬', poster: makeReelArt(caption || 'reel') })
            onClose()
          }}
        >
          Share reel
        </button>
      }
    >
      <input ref={fileRef} type="file" accept="video/*" hidden onChange={pick} />
      {video ? (
        <video src={video} controls style={{ width: '100%', borderRadius: 8, maxHeight: 360, background: '#000' }} />
      ) : (
        <button className="add-media" style={{ height: 200 }} onClick={() => fileRef.current.click()} disabled={busy}>
          <Icon name="video" size={26} style={{ color: '#f3425f' }} />
          {busy ? 'Loading video…' : 'Select a video from your device'}
        </button>
      )}
      <textarea
        className="composer-textarea"
        style={{ minHeight: 70, fontSize: 15, marginTop: 12 }}
        placeholder="Write a caption…"
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
      />
    </Modal>
  )
}

function ReelItem({ reel, muted, setMuted }) {
  const { getUser, currentUser, toggleReelLike, addReelComment, relationship, sendFriendRequest } = useApp()
  const author = getUser(reel.authorId)
  const videoRef = useRef(null)
  const wrapRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [draft, setDraft] = useState('')
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)

  // Autoplay whichever reel is centred in the viewport, like Facebook does.
  useEffect(() => {
    const el = wrapRef.current
    const vid = videoRef.current
    if (!el || !vid) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio > 0.6) {
          vid.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
        } else {
          vid.pause()
          setPlaying(false)
        }
      },
      { threshold: [0, 0.6, 1] }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const togglePlay = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused) vid.play().then(() => setPlaying(true)).catch(() => {})
    else { vid.pause(); setPlaying(false) }
  }

  const liked = reel.likes.includes(currentUser.id)
  const rel = author ? relationship(author.id) : 'self'

  const share = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/reels#${reel.id}`).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="reel" ref={wrapRef} id={reel.id}>
      {failed ? (
        <img className="reel-poster" src={reel.poster} alt="" />
      ) : (
        <video
          ref={videoRef}
          src={reel.video}
          poster={reel.poster || undefined}
          loop
          playsInline
          muted={muted}
          onClick={togglePlay}
          onError={() => setFailed(true)}
        />
      )}

      <div className="reel-top">
        <span className="reel-tag"><Icon name="reels" size={16} /> Reels</span>
        <button className="reel-tag" onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Unmute' : 'Mute'}>
          <Icon name={muted ? 'mute' : 'volume'} size={16} />
        </button>
      </div>

      {!playing && !failed && (
        <div className="reel-center-play"><div className="bubble"><Icon name="play" size={28} /></div></div>
      )}
      {failed && (
        <span className="reel-tag" style={{ position: 'absolute', top: 56, left: 12, fontSize: 12, fontWeight: 600, zIndex: 3 }}>
          Preview · video source unreachable
        </span>
      )}

      <div className="reel-overlay" onClick={(e) => e.target === e.currentTarget && togglePlay()}>
        <div className="reel-info">
          <div className="reel-author">
            <Avatar user={author} size={40} />
            <div>
              <Link to={`/profile/${author?.id}`} className="bold" style={{ color: '#fff' }}>{author?.name}</Link>
              <div className="small" style={{ opacity: .85 }}>{timeAgo(reel.createdAt)}</div>
            </div>
            {rel === 'none' && (
              <button className="btn" style={{ background: 'rgba(255,255,255,.25)', color: '#fff', padding: '6px 12px' }}
                onClick={() => sendFriendRequest(author.id)}>Add friend</button>
            )}
            {rel === 'sent' && <span className="small" style={{ opacity: .8 }}>Request sent</span>}
          </div>
          <div className="reel-caption">{reel.caption}</div>
          <div className="reel-music"><Icon name="music" size={14} /> {reel.music}</div>
        </div>

        <div className="reel-rail">
          <button className={`reel-btn${liked ? ' liked' : ''}`} onClick={() => toggleReelLike(reel.id)}>
            <span className="bubble"><Icon name="like" size={20} /></span>
            {countLabel(reel.likes.length)}
          </button>
          <button className="reel-btn" onClick={() => setShowComments(true)}>
            <span className="bubble"><Icon name="comment" size={20} /></span>
            {countLabel(reel.comments.length)}
          </button>
          <button className="reel-btn" onClick={share}>
            <span className="bubble"><Icon name="share" size={20} /></span>
            {copied ? 'Copied' : countLabel(reel.shares)}
          </button>
          <button className="reel-btn"><span className="bubble"><Icon name="dots" size={20} /></span></button>
        </div>
      </div>

      {showComments && (
        <div className="reel-comments" onClick={(e) => e.stopPropagation()}>
          <div className="reel-comments-head">
            Comments
            <button className="icon-btn" style={{ position: 'absolute', right: 8, top: 6 }} onClick={() => setShowComments(false)}>
              <Icon name="close" size={14} />
            </button>
          </div>
          <div className="reel-comments-list">
            {reel.comments.map((c) => {
              const u = getUser(c.userId)
              return (
                <div className="comment" key={c.id}>
                  <Avatar user={u} size={32} />
                  <div>
                    <div className="comment-body">
                      <div className="bold small">{u?.name}</div>
                      <div>{c.text}</div>
                    </div>
                    <div className="comment-meta"><span>{timeAgo(c.createdAt)}</span></div>
                  </div>
                </div>
              )
            })}
            {reel.comments.length === 0 && <div className="empty small">No comments yet. Say something!</div>}
          </div>
          <form
            className="comment-form"
            style={{ padding: 12, borderTop: '1px solid var(--divider-soft)' }}
            onSubmit={(e) => { e.preventDefault(); addReelComment(reel.id, draft); setDraft('') }}
          >
            <Avatar user={currentUser} size={32} link={false} />
            <div className="comment-input">
              <input placeholder="Comment as you…" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit" style={{ color: 'var(--fb-blue)' }}><Icon name="send" size={18} /></button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default function Reels() {
  const { db } = useApp()
  const [muted, setMuted] = useState(true)
  const [creating, setCreating] = useState(false)

  const scrollRef = useCallback((node) => {
    if (node && window.location.hash) {
      const el = document.getElementById(window.location.hash.slice(1))
      el?.scrollIntoView()
    }
  }, [])

  return (
    <div className="reels-page">
      <div className="reels-scroll" ref={scrollRef}>
        {db.reels.map((r) => <ReelItem key={r.id} reel={r} muted={muted} setMuted={setMuted} />)}
        {db.reels.length === 0 && <div className="empty" style={{ color: '#fff' }}>No reels yet</div>}
      </div>

      <button
        className="btn btn-primary"
        style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 50, borderRadius: 999, padding: '12px 20px', boxShadow: 'var(--shadow-lg)' }}
        onClick={() => setCreating(true)}
      >
        <Icon name="plus" size={18} /> Create reel
      </button>

      {creating && <CreateReelModal onClose={() => setCreating(false)} />}
    </div>
  )
}
