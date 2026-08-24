import { Link } from 'react-router-dom'

export default function Avatar({ user, size = 40, link = true, style }) {
  if (!user) return null
  const img = (
    <img
      className="round"
      src={user.avatar}
      alt={user.name}
      width={size}
      height={size}
      style={{ width: size, height: size, flex: `0 0 ${size}px`, ...style }}
    />
  )
  return link ? <Link to={`/profile/${user.id}`}>{img}</Link> : img
}
