import { useRef, useState } from 'react'
import { useApp } from '../context/AppContext'
import { fileToDataUrl } from '../lib/storage'
import Icon from './Icon'
import Avatar from './Avatar'
import Modal from './Modal'

const BACKGROUNDS = [
  null,
  'linear-gradient(45deg,#f5515f,#9f041b)',
  'linear-gradient(45deg,#1877f2,#00c6ff)',
  'linear-gradient(45deg,#11998e,#38ef7d)',
  'linear-gradient(45deg,#7f00ff,#e100ff)',
  'linear-gradient(45deg,#f7971e,#ffd200)',
  'linear-gradient(45deg,#232526,#414345)',
]

export function CreatePostModal({ onClose }) {
  const { currentUser, createPost } = useApp()
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const [bg, setBg] = useState(null)
  const [privacy, setPrivacy] = useState('public')
  const fileRef = useRef(null)

  const pick = async (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImage(await fileToDataUrl(file))
      setBg(null)
    }
  }

  const submit = () => {
    if (!text.trim() && !image) return
    createPost({ text: text.trim(), image, bg, privacy })
    onClose()
  }

  return (
    <Modal
      title="Create post"
      onClose={onClose}
      footer={
        <button className="btn btn-primary btn-block" disabled={!text.trim() && !image} onClick={submit}>Post</button>
      }
    >
      <div className="row gap8" style={{ marginBottom: 12 }}>
        <Avatar user={currentUser} size={40} link={false} />
        <div>
          <div className="bold">{currentUser.name}</div>
          <select className="privacy-select" value={privacy} onChange={(e) => setPrivacy(e.target.value)}>
            <option value="public">🌐 Public</option>
            <option value="friends">👥 Friends</option>
            <option value="only-me">🔒 Only me</option>
          </select>
        </div>
      </div>

      <textarea
        className="composer-textarea"
        autoFocus
        placeholder={`What's on your mind, ${currentUser.firstName}?`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        style={bg ? { background: bg, color: '#fff', borderRadius: 8, padding: 16, textAlign: 'center', fontSize: 24, fontWeight: 700, minHeight: 200 } : undefined}
      />

      {!image && (
        <div className="bg-picker">
          {BACKGROUNDS.map((b, i) => (
            <button
              key={i}
              className={`bg-swatch${bg === b ? ' active' : ''}`}
              style={{ background: b || 'var(--card-alt)' }}
              onClick={() => setBg(b)}
              aria-label={b ? `Background ${i}` : 'No background'}
            >{!b && <span style={{ fontSize: 11 }}>Aa</span>}</button>
          ))}
        </div>
      )}

      {image && (
        <div style={{ position: 'relative' }}>
          <img className="preview-img" src={image} alt="Selected" />
          <button className="icon-btn" style={{ position: 'absolute', top: 20, right: 8 }} onClick={() => setImage(null)}>
            <Icon name="close" size={14} />
          </button>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
      <button className="add-media" onClick={() => fileRef.current.click()}>
        <Icon name="photo" size={22} style={{ color: '#45bd62' }} /> Add photos
      </button>
    </Modal>
  )
}

export default function Composer() {
  const { currentUser } = useApp()
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="card composer">
        <div className="composer-top">
          <Avatar user={currentUser} size={40} />
          <button className="composer-input" onClick={() => setOpen(true)}>
            What's on your mind, {currentUser.firstName}?
          </button>
        </div>
        <div className="composer-actions">
          <button className="composer-action" onClick={() => setOpen(true)}>
            <Icon name="video" size={22} style={{ color: '#f3425f' }} /> Live video
          </button>
          <button className="composer-action" onClick={() => setOpen(true)}>
            <Icon name="photo" size={22} style={{ color: '#45bd62' }} /> Photo/video
          </button>
          <button className="composer-action" onClick={() => setOpen(true)}>
            <Icon name="feeling" size={22} style={{ color: '#f7b928' }} /> Feeling/activity
          </button>
        </div>
      </div>
      {open && <CreatePostModal onClose={() => setOpen(false)} />}
    </>
  )
}
