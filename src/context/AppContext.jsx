import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { loadDB, saveDB, resetDB, getSession, setSession, uid } from '../lib/storage'
import { makeAvatar, makeCover } from '../lib/avatar'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadDB())
  const [currentUserId, setCurrentUserId] = useState(() => getSession())
  const [theme, setTheme] = useState(() => localStorage.getItem('fb_theme') || 'light')

  useEffect(() => { saveDB(db) }, [db])
  useEffect(() => { setSession(currentUserId) }, [currentUserId])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('fb_theme', theme)
  }, [theme])

  const currentUser = useMemo(
    () => db.users.find((u) => u.id === currentUserId) || null,
    [db.users, currentUserId]
  )

  const update = useCallback((fn) => setDb((prev) => fn(structuredClone(prev))), [])

  const getUser = useCallback((id) => db.users.find((u) => u.id === id), [db.users])

  const notify = (draft, { to, from, type, text, link }) => {
    if (to === from) return
    draft.notifications.unshift({ id: uid('n'), to, from, type, text, link, read: false, createdAt: Date.now() })
  }

  /* ---------------- auth ---------------- */

  const signup = ({ firstName, lastName, email, password, gender, dob }) => {
    const exists = db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (exists) return { error: 'Someone already has that email address. Try another one.' }
    const name = `${firstName.trim()} ${lastName.trim()}`
    const user = {
      id: uid('u'),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name,
      email: email.trim().toLowerCase(),
      password,
      gender,
      dob,
      avatar: makeAvatar(name),
      cover: makeCover(name),
      bio: '',
      work: '',
      city: '',
      studiedAt: '',
      friends: [],
      followers: 0,
      createdAt: Date.now(),
    }
    update((d) => {
      d.users.push(user)
      // Welcome the new account with a few suggested requests so the flow is usable.
      d.users.slice(0, 3).forEach((other) => {
        if (other.id !== user.id) {
          d.friendRequests.push({ id: uid('fr'), from: other.id, to: user.id, createdAt: Date.now() })
          notify(d, { to: user.id, from: other.id, type: 'request', text: 'sent you a friend request.', link: '/friends' })
        }
      })
      return d
    })
    setCurrentUserId(user.id)
    return { user }
  }

  const login = ({ email, password }) => {
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!user) return { error: 'The email you entered isn’t connected to an account.' }
    if (user.password !== password) return { error: 'The password you’ve entered is incorrect.' }
    setCurrentUserId(user.id)
    return { user }
  }

  const logout = () => setCurrentUserId(null)

  const updateProfile = (patch) =>
    update((d) => {
      const u = d.users.find((x) => x.id === currentUserId)
      if (u) {
        Object.assign(u, patch)
        u.name = `${u.firstName} ${u.lastName}`
      }
      return d
    })

  /* ---------------- posts ---------------- */

  const createPost = ({ text, image, bg, privacy = 'public' }) =>
    update((d) => {
      d.posts.unshift({
        id: uid('p'),
        authorId: currentUserId,
        text,
        image: image || null,
        bg: bg || null,
        privacy,
        createdAt: Date.now(),
        likes: [],
        comments: [],
        shares: 0,
      })
      return d
    })

  const deletePost = (postId) =>
    update((d) => {
      d.posts = d.posts.filter((p) => !(p.id === postId && p.authorId === currentUserId))
      return d
    })

  const toggleLike = (postId) =>
    update((d) => {
      const p = d.posts.find((x) => x.id === postId)
      if (!p) return d
      const i = p.likes.indexOf(currentUserId)
      if (i >= 0) p.likes.splice(i, 1)
      else {
        p.likes.push(currentUserId)
        notify(d, { to: p.authorId, from: currentUserId, type: 'like', text: 'liked your post.', link: '/' })
      }
      return d
    })

  const addComment = (postId, text) =>
    update((d) => {
      const p = d.posts.find((x) => x.id === postId)
      if (!p || !text.trim()) return d
      p.comments.push({ id: uid('c'), userId: currentUserId, text: text.trim(), createdAt: Date.now() })
      notify(d, { to: p.authorId, from: currentUserId, type: 'comment', text: 'commented on your post.', link: '/' })
      return d
    })

  const sharePost = (postId) =>
    update((d) => {
      const p = d.posts.find((x) => x.id === postId)
      if (!p) return d
      p.shares += 1
      d.posts.unshift({
        id: uid('p'),
        authorId: currentUserId,
        text: '',
        image: p.image,
        bg: p.bg,
        sharedFrom: { postId: p.id, authorId: p.authorId, text: p.text, createdAt: p.createdAt },
        privacy: 'public',
        createdAt: Date.now(),
        likes: [],
        comments: [],
        shares: 0,
      })
      notify(d, { to: p.authorId, from: currentUserId, type: 'share', text: 'shared your post.', link: '/' })
      return d
    })

  /* ---------------- reels ---------------- */

  const createReel = ({ video, caption, poster, music }) =>
    update((d) => {
      d.reels.unshift({
        id: uid('r'),
        authorId: currentUserId,
        video,
        poster: poster || null,
        caption,
        music: music || 'Original audio',
        createdAt: Date.now(),
        likes: [],
        comments: [],
        shares: 0,
      })
      return d
    })

  const toggleReelLike = (reelId) =>
    update((d) => {
      const r = d.reels.find((x) => x.id === reelId)
      if (!r) return d
      const i = r.likes.indexOf(currentUserId)
      if (i >= 0) r.likes.splice(i, 1)
      else {
        r.likes.push(currentUserId)
        notify(d, { to: r.authorId, from: currentUserId, type: 'like', text: 'liked your reel.', link: '/reels' })
      }
      return d
    })

  const addReelComment = (reelId, text) =>
    update((d) => {
      const r = d.reels.find((x) => x.id === reelId)
      if (!r || !text.trim()) return d
      r.comments.push({ id: uid('c'), userId: currentUserId, text: text.trim(), createdAt: Date.now() })
      notify(d, { to: r.authorId, from: currentUserId, type: 'comment', text: 'commented on your reel.', link: '/reels' })
      return d
    })

  /* ---------------- friends ---------------- */

  const sendFriendRequest = (toId) =>
    update((d) => {
      const dup = d.friendRequests.some(
        (r) => (r.from === currentUserId && r.to === toId) || (r.from === toId && r.to === currentUserId)
      )
      const me = d.users.find((u) => u.id === currentUserId)
      if (dup || toId === currentUserId || me.friends.includes(toId)) return d
      d.friendRequests.push({ id: uid('fr'), from: currentUserId, to: toId, createdAt: Date.now() })
      notify(d, { to: toId, from: currentUserId, type: 'request', text: 'sent you a friend request.', link: '/friends' })
      return d
    })

  const cancelFriendRequest = (toId) =>
    update((d) => {
      d.friendRequests = d.friendRequests.filter((r) => !(r.from === currentUserId && r.to === toId))
      return d
    })

  const acceptFriendRequest = (requestId) =>
    update((d) => {
      const req = d.friendRequests.find((r) => r.id === requestId)
      if (!req) return d
      const a = d.users.find((u) => u.id === req.from)
      const b = d.users.find((u) => u.id === req.to)
      if (a && b) {
        if (!a.friends.includes(b.id)) a.friends.push(b.id)
        if (!b.friends.includes(a.id)) b.friends.push(a.id)
      }
      d.friendRequests = d.friendRequests.filter((r) => r.id !== requestId)
      notify(d, { to: req.from, from: req.to, type: 'accept', text: 'accepted your friend request.', link: '/friends' })
      return d
    })

  const declineFriendRequest = (requestId) =>
    update((d) => {
      d.friendRequests = d.friendRequests.filter((r) => r.id !== requestId)
      return d
    })

  const unfriend = (otherId) =>
    update((d) => {
      const a = d.users.find((u) => u.id === currentUserId)
      const b = d.users.find((u) => u.id === otherId)
      if (a) a.friends = a.friends.filter((id) => id !== otherId)
      if (b) b.friends = b.friends.filter((id) => id !== currentUserId)
      return d
    })

  /* ---------------- relationship helpers ---------------- */

  const relationship = useCallback(
    (otherId) => {
      if (!currentUser || otherId === currentUserId) return 'self'
      if (currentUser.friends.includes(otherId)) return 'friends'
      if (db.friendRequests.some((r) => r.from === currentUserId && r.to === otherId)) return 'sent'
      if (db.friendRequests.some((r) => r.from === otherId && r.to === currentUserId)) return 'incoming'
      return 'none'
    },
    [currentUser, currentUserId, db.friendRequests]
  )

  const mutualFriends = useCallback(
    (otherId) => {
      const other = db.users.find((u) => u.id === otherId)
      if (!other || !currentUser) return 0
      return other.friends.filter((id) => currentUser.friends.includes(id)).length
    },
    [db.users, currentUser]
  )

  const incomingRequests = useMemo(
    () => db.friendRequests.filter((r) => r.to === currentUserId),
    [db.friendRequests, currentUserId]
  )

  const myNotifications = useMemo(
    () => db.notifications.filter((n) => n.to === currentUserId),
    [db.notifications, currentUserId]
  )

  const markNotificationsRead = () =>
    update((d) => {
      d.notifications.forEach((n) => { if (n.to === currentUserId) n.read = true })
      return d
    })

  const suggestions = useMemo(() => {
    if (!currentUser) return []
    return db.users
      .filter((u) => u.id !== currentUserId && !currentUser.friends.includes(u.id) && relationship(u.id) === 'none')
      .map((u) => ({ ...u, mutual: mutualFriends(u.id) }))
      .sort((a, b) => b.mutual - a.mutual)
  }, [db.users, currentUser, currentUserId, relationship, mutualFriends])

  // Feed: my posts + friends' posts first, then the rest of the network.
  const feed = useMemo(() => {
    if (!currentUser) return []
    const circle = new Set([currentUserId, ...currentUser.friends])
    const sorted = [...db.posts].sort((a, b) => b.createdAt - a.createdAt)
    return [...sorted.filter((p) => circle.has(p.authorId)), ...sorted.filter((p) => !circle.has(p.authorId))]
  }, [db.posts, currentUser, currentUserId])

  const hardReset = () => {
    resetDB()
    setCurrentUserId(null)
    setDb(loadDB())
  }

  const value = {
    db, currentUser, currentUserId, theme, setTheme,
    getUser, signup, login, logout, updateProfile,
    createPost, deletePost, toggleLike, addComment, sharePost,
    createReel, toggleReelLike, addReelComment,
    sendFriendRequest, cancelFriendRequest, acceptFriendRequest, declineFriendRequest, unfriend,
    relationship, mutualFriends, incomingRequests, suggestions, feed,
    myNotifications, markNotificationsRead, hardReset,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
