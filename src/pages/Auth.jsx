import { useState } from 'react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = Array.from({ length: 90 }, (_, i) => 2026 - i)
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1)

function SignupModal({ onClose }) {
  const { signup } = useApp()
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '',
    day: 14, month: 4, year: 2000, gender: 'female',
  })
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const { firstName, lastName, email, password } = form
    if (!firstName.trim() || !lastName.trim()) return setError('What’s your name? Please enter your first and last name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('Please enter a valid email address.')
    if (password.length < 6) return setError('Your password must be at least 6 characters long.')
    const dob = `${form.year}-${String(Number(form.month) + 1).padStart(2, '0')}-${String(form.day).padStart(2, '0')}`
    const res = signup({ ...form, dob })
    if (res.error) setError(res.error)
  }

  return (
    <Modal
      width={432}
      onClose={onClose}
      title={
        <div>
          <div style={{ fontSize: 32, fontWeight: 700 }}>Sign Up</div>
          <div className="small muted" style={{ fontWeight: 400 }}>It's quick and easy.</div>
        </div>
      }
    >
      <form onSubmit={submit}>
        {error && <div className="auth-error">{error}</div>}
        <div className="name-row">
          <input className="auth-input" placeholder="First name" value={form.firstName} onChange={set('firstName')} />
          <input className="auth-input" placeholder="Surname" value={form.lastName} onChange={set('lastName')} />
        </div>
        <input className="auth-input" placeholder="Email address" value={form.email} onChange={set('email')} />
        <input className="auth-input" type="password" placeholder="New password" value={form.password} onChange={set('password')} />

        <div className="field-label">Date of birth</div>
        <div className="name-row" style={{ marginBottom: 12 }}>
          <select className="auth-input" style={{ marginBottom: 0 }} value={form.day} onChange={set('day')}>
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="auth-input" style={{ marginBottom: 0 }} value={form.month} onChange={set('month')}>
            {MONTHS.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </select>
          <select className="auth-input" style={{ marginBottom: 0 }} value={form.year} onChange={set('year')}>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="field-label">Gender</div>
        <div className="gender-row">
          {['female', 'male', 'other'].map((g) => (
            <label key={g} className="gender-opt">
              <span style={{ textTransform: 'capitalize' }}>{g === 'other' ? 'Custom' : g}</span>
              <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={set('gender')} />
            </label>
          ))}
        </div>

        <div className="small muted" style={{ marginBottom: 12 }}>
          By clicking Sign Up, you agree to our Terms, Privacy Policy and Cookies Policy.
        </div>
        <div style={{ textAlign: 'center' }}>
          <button type="submit" className="btn btn-green" style={{ padding: '8px 64px', fontSize: 18 }}>Sign Up</button>
        </div>
      </form>
    </Modal>
  )
}

export default function Auth() {
  const { login, db } = useApp()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [signupOpen, setSignupOpen] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    const res = login(form)
    if (res.error) setError(res.error)
  }

  const demo = (u) => {
    setForm({ email: u.email, password: 'password' })
    setError('')
    login({ email: u.email, password: 'password' })
  }

  return (
    <div className="auth-page">
      <div className="auth-wrap">
        <div className="auth-brand">
          <h1 className="auth-logo">facebook</h1>
          <p className="auth-tag">Connect with friends and the world around you on Facebook.</p>
        </div>

        <div className="auth-col">
          <form className="auth-card" onSubmit={submit}>
            {error && <div className="auth-error">{error}</div>}
            <input
              className="auth-input"
              placeholder="Email address or phone number"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <input
              className="auth-input"
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button type="submit" className="btn btn-primary auth-submit">Log In</button>
            <div style={{ textAlign: 'center', margin: '16px 0' }}>
              <a className="link small" href="#" onClick={(e) => e.preventDefault()}>Forgotten password?</a>
            </div>
            <div className="auth-sep" />
            <div style={{ textAlign: 'center' }}>
              <button type="button" className="btn btn-green" style={{ padding: '12px 16px', fontSize: 17 }} onClick={() => setSignupOpen(true)}>
                Create new account
              </button>
            </div>
          </form>

          <div className="demo-box">
            <div className="bold" style={{ color: 'var(--text)' }}>Demo accounts (password: <code>password</code>)</div>
            <div>
              {db.users.slice(0, 5).map((u) => (
                <button key={u.id} className="demo-chip" onClick={() => demo(u)}>{u.name}</button>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 14 }}>
            <span className="bold">Create a Page</span> for a celebrity, brand or business.
          </p>
        </div>
      </div>

      <footer className="auth-footer">
        English (UK) · हिन्दी · मराठी · বাংলা · తెలుగు · தமிழ் · ગુજરાતી · ಕನ್ನಡ
        <div className="auth-sep" style={{ maxWidth: 980, margin: '12px auto' }} />
        Meta © 2026 · Demo clone built with React + Vite
      </footer>

      {signupOpen && <SignupModal onClose={() => setSignupOpen(false)} />}
    </div>
  )
}
