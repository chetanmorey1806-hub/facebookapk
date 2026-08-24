import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { timeAgo, countLabel } from '../lib/storage'
import Icon from './Icon'
import Avatar from './Avatar'

function Comment({ c }) {
  const { getUser } = useApp()
  const u = getUser(c.userId)
  if (!u) return null
  return (
    <div className="comment">
      <Avatar user={u} size={32} />
      <div>
        <div className="comment-body">
          <Link to={`/profile/${u.id}`} className="bold small">{u.name}</Link>
          <div>{c.text}</div>
        </div>
        <div className="comment-meta">
          <span>{timeAgo(c.createdAt)}</span>
          <button className="bold">Like</button>
          <button className="bold">Reply</button>
        </div>
      </div>
    </div>
  )
}

export default function PostCard({ post }) {
  const { getUser, currentUser, toggleLike, addComment, sharePost, deletePost } = useApp()
  const author = getUser(post.authorId)
  const [showComments, setShowComments] = useState(false)
  const [draft, setDraft] = useState('')
  const [menu, setMenu] = useState(false)
  if (!author) return null

  const liked = post.likes.includes(currentUser.id)
  const original = post.sharedFrom ? getUser(post.sharedFrom.authorId) : null

  const submitComment = (e) => {
    e.preventDefault()
    if (!draft.trim()) return
    addComment(post.id, draft)
    setDraft('')
    setShowComments(true)
  }

  const likeText = () => {
    if (post.likes.length === 0) return ''
    const others = post.likes.filter((id) => id !== currentUser.id)
    if (liked && others.length === 0) return 'You'
    if (liked) return `You and ${countLabel(others.length)} other${others.length > 1 ? 's' : ''}`
    const first = getUser(post.likes[0])
    return post.likes.length === 1 ? first?.name : `${first?.firstName} and ${countLabel(post.likes.length - 1)} others`
  }

  return (
    <article className="card post">
      <div className="post-head">
        <Avatar user={author} size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div>
            <Link to={`/profile/${author.id}`} className="bold">{author.name}</Link>
            {post.sharedFrom && original && (
              <span className="muted"> shared <Link to={`/profile/${original.id}`} className="bold">{original.name}</Link>'s post</span>
            )}
          </div>
          <div className="small muted row gap8" style={{ gap: 4 }}>
            {timeAgo(post.createdAt)} ·
            <Icon name={post.privacy === 'public' ? 'globe' : post.privacy === 'friends' ? 'group' : 'person'} size={12} />
          </div>
        </div>
        <div style={{ position: 'relative' }}>
          <button className="icon-btn btn-ghost" onClick={() => setMenu((m) => !m)}><Icon name="dots" size={20} /></button>
          {menu && (
            <>
              <div className="overlay-catch" onClick={() => setMenu(false)} />
              <div className="dropdown" style={{ width: 240, right: 0, top: 40 }}>
                <button className="dd-item"><Icon name="bookmark" size={18} /> Save post</button>
                <button className="dd-item"><Icon name="flag" size={18} /> Report post</button>
                {post.authorId === currentUser.id && (
                  <button className="dd-item" onClick={() => { deletePost(post.id); setMenu(false) }}>
                    <Icon name="close" size={18} /> Delete post
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {post.text && !post.bg && (
        <div className={`post-text${post.text.length < 60 && !post.image ? ' big' : ''}`}>{post.text}</div>
      )}
      {post.text && post.bg && <div className="post-bg" style={{ background: post.bg }}>{post.text}</div>}

      {post.sharedFrom && (
        <div className="shared-box">
          <div style={{ padding: '10px 12px' }}>
            <div className="bold">{original?.name}</div>
            <div className="small muted">{timeAgo(post.sharedFrom.createdAt)}</div>
            <div style={{ marginTop: 6 }}>{post.sharedFrom.text}</div>
          </div>
          {post.image && <img className="post-img" src={post.image} alt="" />}
        </div>
      )}

      {post.image && !post.sharedFrom && <img className="post-img" src={post.image} alt="Post attachment" />}

      {(post.likes.length > 0 || post.comments.length > 0 || post.shares > 0) && (
        <div className="post-stats">
          <div className="reaction-chips">
            {post.likes.length > 0 && (
              <>
                <span className="chip-like"><Icon name="like" size={10} /></span>
                <span className="chip-love">❤</span>
                <span className="small" style={{ marginLeft: 4 }}>{likeText()}</span>
              </>
            )}
          </div>
          <div className="row gap12 small">
            {post.comments.length > 0 && (
              <button onClick={() => setShowComments((s) => !s)}>{post.comments.length} comments</button>
            )}
            {post.shares > 0 && <span>{post.shares} shares</span>}
          </div>
        </div>
      )}

      <div className="post-actions">
        <button className={`post-action${liked ? ' active' : ''}`} onClick={() => toggleLike(post.id)}>
          <Icon name="like" size={18} /> Like
        </button>
        <button className="post-action" onClick={() => setShowComments((s) => !s)}>
          <Icon name="comment" size={18} /> Comment
        </button>
        <button className="post-action" onClick={() => sharePost(post.id)}>
          <Icon name="share" size={18} /> Share
        </button>
      </div>

      {showComments && (
        <div className="comments">
          {post.comments.map((c) => <Comment key={c.id} c={c} />)}
          <form className="comment-form" onSubmit={submitComment}>
            <Avatar user={currentUser} size={32} link={false} />
            <div className="comment-input">
              <input
                placeholder="Write a comment..."
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button type="submit" style={{ color: 'var(--fb-blue)' }} aria-label="Send comment">
                <Icon name="send" size={18} />
              </button>
            </div>
          </form>
        </div>
      )}
    </article>
  )
}
