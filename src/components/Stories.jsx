import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Icon from './Icon'
import Modal from './Modal'

export default function Stories() {
  const { db, currentUser, getUser } = useApp()
  const [viewing, setViewing] = useState(null)

  return (
    <>
      <div className="stories">
        <div className="story story-create" onClick={() => alert('Story creation is a demo — try creating a post or a reel!')}>
          <img className="photo" src={currentUser.avatar} alt={currentUser.name} />
          <div className="foot">
            <div className="story-plus"><Icon name="plus" size={20} /></div>
            <div className="small bold" style={{ textAlign: 'center' }}>Create story</div>
          </div>
        </div>
        {db.stories.map((s) => {
          const u = getUser(s.userId)
          if (!u) return null
          return (
            <div key={s.id} className="story" onClick={() => setViewing({ ...s, user: u })}>
              <img src={s.image} alt={s.text} />
              <img className="story-ring round" src={u.avatar} alt="" style={{ position: 'absolute', top: 8, left: 8, width: 40, height: 40 }} />
              <div className="story-name">{u.name}</div>
            </div>
          )
        })}
      </div>

      {viewing && (
        <Modal title={`${viewing.user.name}'s story`} onClose={() => setViewing(null)} width={420}>
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden' }}>
            <img src={viewing.image} alt="" style={{ width: '100%', aspectRatio: '9/16', objectFit: 'cover' }} />
            <div style={{
              position: 'absolute', inset: 0, display: 'grid', placeItems: 'center',
              color: '#fff', fontSize: 28, fontWeight: 700, textShadow: '0 2px 8px rgba(0,0,0,.6)',
            }}>{viewing.text}</div>
          </div>
        </Modal>
      )}
    </>
  )
}
