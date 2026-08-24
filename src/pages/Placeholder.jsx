import { Link } from 'react-router-dom'
import Icon from '../components/Icon'

export default function Placeholder({ title, icon = 'store', note }) {
  return (
    <div className="page-wrap">
      <div className="card empty" style={{ margin: 24, padding: '60px 20px' }}>
        <div className="side-icon" style={{ width: 64, height: 64, margin: '0 auto 16px' }}>
          <Icon name={icon} size={32} />
        </div>
        <h2 style={{ margin: '0 0 8px', color: 'var(--text)' }}>{title}</h2>
        <p>{note || `${title} isn't part of this demo yet.`}</p>
        <Link className="btn btn-primary" to="/" style={{ marginTop: 12 }}>Back to feed</Link>
      </div>
    </div>
  )
}
