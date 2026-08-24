import { makeAvatar, makeCover, makePhoto, makeReelArt } from './avatar'

const uid = (p) => `${p}_${Math.random().toString(36).slice(2, 9)}`
const mins = (n) => Date.now() - n * 60000

const PEOPLE = [
  ['Rahul', 'Sharma', 'Software Engineer at TCS', 'Pune, Maharashtra'],
  ['Priya', 'Patil', 'Designer at Infosys', 'Mumbai, Maharashtra'],
  ['Amit', 'Deshmukh', 'Civil Engineer', 'Nagpur, Maharashtra'],
  ['Sneha', 'Kulkarni', 'Doctor at Ruby Hall', 'Pune, Maharashtra'],
  ['Vikram', 'Singh', 'Photographer', 'Delhi'],
  ['Anjali', 'Verma', 'Teacher at DPS', 'Bengaluru, Karnataka'],
  ['Rohit', 'Jadhav', 'Cricketer', 'Kolhapur, Maharashtra'],
  ['Neha', 'Gupta', 'Marketing Manager', 'Hyderabad'],
  ['Karan', 'Mehta', 'Chef at Taj', 'Ahmedabad, Gujarat'],
  ['Pooja', 'Rane', 'Content Creator', 'Nashik, Maharashtra'],
  ['Sameer', 'Khan', 'Music Producer', 'Mumbai, Maharashtra'],
  ['Ishita', 'Nair', 'Travel Blogger', 'Kochi, Kerala'],
]

const POST_TEXTS = [
  { text: 'Finally completed my first marathon today! 🏃‍♂️ 42km of pure madness. Thank you everyone for the support ❤️', photo: 'Marathon 2026' },
  { text: 'Sunday vibes ☀️ Nothing beats a hot cup of chai and a good book.', photo: null },
  { text: 'New office, new beginnings 🎉 Excited to start this journey!', photo: 'Day One' },
  { text: 'Throwback to the Goa trip 🌊 Miss these people already.', photo: 'Goa 2025' },
  { text: 'Happy Birthday to my best friend 🎂 May you always stay this crazy!', photo: null },
  { text: 'Homemade puran poli 😍 Recipe in comments for anyone who asked!', photo: 'Puran Poli' },
  { text: 'Sunset from my balcony today. No filter needed 🌇', photo: 'Sunset' },
  { text: 'Just adopted this little guy 🐶 Meet Bruno!', photo: 'Bruno' },
  { text: 'Cleared my certification exam on the first attempt 🥳 Hard work pays off.', photo: null },
  { text: 'Trek to Rajgad fort completed ⛰️ The view from the top was worth every step.', photo: 'Rajgad Fort' },
  { text: 'Started learning guitar at 28. Never too late 🎸', photo: null },
  { text: 'Diwali celebrations at home ✨ Wishing everyone light and happiness.', photo: 'Happy Diwali' },
]

const COMMENT_TEXTS = [
  'Congratulations! 🎉', 'This is amazing 😍', 'Wow, superb!', 'Miss you yaar ❤️',
  'Looking great 🔥', 'Proud of you!', 'Where is this place?', 'Count me in next time 😄',
  'Beautiful shot 📸', 'Kya baat hai! 👏',
]

const REELS = [
  { caption: 'Morning ride through the hills 🏍️ #reels #travel', music: 'Original audio · Vikram Singh',
    video: '/reels/reel-1.mp4' },
  { caption: 'POV: when the beat drops 🎧🔥', music: 'Trending audio · Lofi Beats',
    video: '/reels/reel-2.mp4' },
  { caption: 'Cooking the perfect pasta in 30 seconds 🍝', music: 'Original audio · Karan Mehta',
    video: '/reels/reel-3.mp4' },
  { caption: 'This trek view broke the internet ⛰️😱', music: 'Sound · Nature Vibes',
    video: '/reels/reel-4.mp4' },
  { caption: 'Dance practice day 42 💃 #dance #viral', music: 'Trending audio · Desi Mix',
    video: '/reels/reel-5.mp4' },
  { caption: 'Street food tour of Mumbai 🌮 Part 3', music: 'Original audio · Ishita Nair',
    video: '/reels/reel-6.mp4' },
]

const BIOS = [
  'Living life one day at a time ✨',
  'Coffee first, everything else later ☕',
  'Wanderer · Foodie · Dreamer',
  'Be kind. Always. 💙',
  'Making memories, not excuses 📸',
  'Work hard, travel harder 🌍',
]

const STORY_TEXTS = ['Good morning ☀️', 'On the way 🚗', 'Chai time ☕', 'Gym done 💪', 'New song 🎵', 'Weekend! 🎉']

export function buildSeed() {
  const users = PEOPLE.map(([first, last, work, city], idx) => {
    const name = `${first} ${last}`
    return {
      id: uid('u'),
      firstName: first,
      lastName: last,
      name,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
      password: 'password',
      gender: 'other',
      dob: '1996-05-14',
      avatar: makeAvatar(name),
      cover: makeCover(name),
      bio: BIOS[idx % BIOS.length],
      work,
      city,
      studiedAt: 'Savitribai Phule Pune University',
      friends: [],
      followers: 120 + (name.length * 37) % 900,
      createdAt: mins(60 * 24 * 400),
    }
  })

  const byName = (n) => users.find((u) => u.name.startsWith(n))

  // Everyone in the seed knows a few others.
  const link = (a, b) => {
    if (!a.friends.includes(b.id)) a.friends.push(b.id)
    if (!b.friends.includes(a.id)) b.friends.push(a.id)
  }
  users.forEach((u, i) => {
    link(u, users[(i + 1) % users.length])
    link(u, users[(i + 3) % users.length])
    link(u, users[(i + 5) % users.length])
  })

  const posts = POST_TEXTS.map((p, i) => {
    const author = users[i % users.length]
    const likers = users.filter((_, k) => (k + i) % 3 === 0).map((u) => u.id)
    return {
      id: uid('p'),
      authorId: author.id,
      text: p.text,
      image: p.photo ? makePhoto(author.name + i, p.photo) : null,
      bg: null,
      privacy: 'public',
      createdAt: mins(25 * (i + 1) + i * 40),
      likes: likers,
      comments: Array.from({ length: (i % 3) + 1 }, (_, c) => ({
        id: uid('c'),
        userId: users[(i + c + 2) % users.length].id,
        text: COMMENT_TEXTS[(i + c) % COMMENT_TEXTS.length],
        createdAt: mins(20 * (i + 1) - c),
      })),
      shares: (i * 3) % 11,
    }
  })

  const reels = REELS.map((r, i) => {
    const author = users[(i * 2) % users.length]
    return {
      id: uid('r'),
      authorId: author.id,
      video: r.video,
      poster: makeReelArt(author.name + 'reel' + i),
      caption: r.caption,
      music: r.music,
      createdAt: mins(120 * (i + 1)),
      likes: users.filter((_, k) => (k + i) % 2 === 0).map((u) => u.id),
      comments: [
        { id: uid('c'), userId: users[(i + 1) % users.length].id, text: COMMENT_TEXTS[i % COMMENT_TEXTS.length], createdAt: mins(60) },
      ],
      shares: (i * 5) % 17,
    }
  })

  const stories = users.slice(0, 6).map((u, i) => ({
    id: uid('s'),
    userId: u.id,
    image: makePhoto(u.name + 'story', ''),
    text: STORY_TEXTS[i % STORY_TEXTS.length],
    createdAt: mins(30 * (i + 1)),
  }))

  return { users, posts, reels, stories, friendRequests: [], notifications: [], byName }
}
