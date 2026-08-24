import { useApp } from '../context/AppContext'
import Stories from '../components/Stories'
import Composer from '../components/Composer'
import PostCard from '../components/PostCard'
import LeftSidebar from '../components/LeftSidebar'
import RightSidebar from '../components/RightSidebar'

export default function Home() {
  const { feed } = useApp()

  return (
    <div className="layout">
      <LeftSidebar />
      <main className="col-main">
        <div className="feed">
          <Stories />
          <Composer />
          {feed.map((p) => <PostCard key={p.id} post={p} />)}
          {feed.length === 0 && <div className="card empty">No posts yet. Be the first to share something!</div>}
        </div>
      </main>
      <RightSidebar />
    </div>
  )
}
