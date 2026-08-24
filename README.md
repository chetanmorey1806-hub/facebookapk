# Facebook Clone — React + Vite

A same-to-same Facebook clone: accounts, news feed, posts, likes/comments/shares,
friend requests, Reels, stories, profiles, search, dark mode — all running in the
browser with a localStorage-backed fake API (no server needed).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the build
```

## Login

- **Create new account** — full signup form (name, email, password, DOB, gender).
  A new account instantly receives 3 friend requests so you can test the flow.
- Or click a **demo account** chip on the login page (password for all: `password`).

## Features

| Area | What works |
| --- | --- |
| Account | Sign up, log in, log out, session persists across refresh, edit profile (name, bio, work, city, photo, cover) |
| Feed | Stories bar, composer (text, colour backgrounds, photo upload, privacy), post ranking (friends first) |
| Posts | Like/unlike, comment, share (creates a re-shared post), delete your own, reaction counts |
| Friends | Send / cancel / accept / decline requests, unfriend, suggestions with mutual-friend counts, all-friends + sent-requests tabs, badge counts in the header |
| Reels | Full-screen vertical snap feed, autoplay of the centred reel, mute toggle, tap to pause, like, comment sheet, share (copies link), **create reel from your own video file** |
| Watch | Feed of video posts with inline players |
| Profile | Cover + avatar, friend-state button (Add / Cancel / Confirm / Friends), tabs: Posts, About, Friends, Photos, Reels |
| Search | Live people suggestions in the header, full results page for people and posts |
| Other | Notifications dropdown (likes, comments, shares, requests), Messenger dropdown, dark mode, responsive down to phone width, demo-data reset |

## Data

Everything lives in `localStorage`:

- `fb_clone_db_v1` — users, posts, reels, stories, friend requests, notifications
- `fb_clone_session_v1` — logged-in user id
- `fb_theme` — light / dark

Seed data (12 users, 12 posts, 6 reels, stories) is generated on first load by
`src/lib/seed.js`. Avatars, covers and post photos are generated locally as SVG
data-URIs, so the app looks complete with zero external assets.
**Account menu → Reset demo data** wipes everything and reseeds.

### About the demo reel videos

The six seeded reels are **real MP4 files bundled with the app** (`public/reels/reel-1..6.mp4`,
~570 KB each, 540x960, 8s, H.264). They were generated locally from canvas animations, so
reels play everywhere — offline, no CDN, no external requests. They are silent, so the
mute button toggles state but there's nothing to hear.

Uploading your own video via **Create reel** also always plays (keep it under ~12 MB, since
it's stored in localStorage as a data-URI).

If a video source ever fails to load, the reel falls back to animated locally-generated
artwork with a small *"Preview · video source unreachable"* badge, and like / comment /
share keep working.

To regenerate or restyle the bundled clips, see the canvas scenes in the project history —
each reel is a plain `(ctx, t, W, H)` draw function recorded through `MediaRecorder`.

## Structure

```
src/
  context/AppContext.jsx   all state + actions (auth, posts, reels, friends)
  lib/seed.js              seed users/posts/reels/stories
  lib/storage.js           localStorage load/save, time-ago, file→data-URI
  lib/avatar.js            SVG avatar / cover / photo / animated reel art
  components/              Header, sidebars, Composer, PostCard, Stories, Modal, Icon, Avatar
  pages/                   Auth, Home, Reels, Watch, Friends, Profile, Search, Placeholder
  styles/index.css         Facebook design tokens, light + dark, responsive
```
