// Locally generated avatars / covers / photos as data-URIs (no network needed).

const PALETTE = [
  ['#1877f2', '#42a5f5'], ['#e91e63', '#ff8a80'], ['#7b1fa2', '#ce93d8'],
  ['#00897b', '#4db6ac'], ['#f4511e', '#ffab91'], ['#3949ab', '#7986cb'],
  ['#43a047', '#a5d6a7'], ['#fb8c00', '#ffcc80'], ['#00acc1', '#80deea'],
  ['#5d4037', '#a1887f'], ['#c62828', '#ef9a9a'], ['#455a64', '#90a4ae'],
]

export function hashCode(str = '') {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function initials(name = '?') {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('')
}

const svgUrl = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`

export function makeAvatar(name) {
  const [a, b] = PALETTE[hashCode(name) % PALETTE.length]
  const text = initials(name)
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="200" height="200" fill="url(#g)"/>
    <text x="100" y="100" font-family="Helvetica,Arial,sans-serif" font-size="80" font-weight="600"
      fill="#ffffff" text-anchor="middle" dominant-baseline="central">${text}</text>
  </svg>`)
}

export function makeCover(seed) {
  const [a, b] = PALETTE[hashCode(seed + 'cover') % PALETTE.length]
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" viewBox="0 0 1200 420">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="1200" height="420" fill="url(#g)"/>
    <circle cx="980" cy="90" r="180" fill="rgba(255,255,255,.10)"/>
    <circle cx="180" cy="380" r="220" fill="rgba(0,0,0,.08)"/>
  </svg>`)
}

// A colourful "photo" placeholder used for post images.
export function makePhoto(seed, label = '') {
  const [a, b] = PALETTE[hashCode(seed + 'photo') % PALETTE.length]
  const r = hashCode(seed) % 100
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/>
    </linearGradient></defs>
    <rect width="900" height="600" fill="url(#g)"/>
    <circle cx="${120 + r * 5}" cy="${140 + r}" r="${90 + r}" fill="rgba(255,255,255,.14)"/>
    <circle cx="${700 - r * 3}" cy="${430 - r}" r="${140 - r / 2}" fill="rgba(0,0,0,.10)"/>
    <path d="M0 470 L240 320 L430 470 L620 250 L900 470 L900 600 L0 600 Z" fill="rgba(0,0,0,.12)"/>
    ${label ? `<text x="450" y="320" font-family="Helvetica,Arial,sans-serif" font-size="46" font-weight="700"
      fill="rgba(255,255,255,.92)" text-anchor="middle">${label}</text>` : ''}
  </svg>`)
}

// Animated SVG artwork used when a reel's video source can't load (offline / blocked CDN).
// SMIL animation runs inside <img>, so the reel still feels alive.
export function makeReelArt(seed, label = '') {
  const i = hashCode(seed)
  const [a, b] = PALETTE[i % PALETTE.length]
  const [c] = PALETTE[(i + 5) % PALETTE.length]
  const dur = 6 + (i % 5)
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${a}"><animate attributeName="stop-color" values="${a};${c};${a}" dur="${dur}s" repeatCount="indefinite"/></stop>
        <stop offset="100%" stop-color="${b}"><animate attributeName="stop-color" values="${b};${a};${b}" dur="${dur}s" repeatCount="indefinite"/></stop>
      </linearGradient>
    </defs>
    <rect width="720" height="1280" fill="url(#bg)"/>
    <g opacity="0.28">
      <circle cx="180" cy="300" r="150" fill="#fff">
        <animate attributeName="cy" values="300;980;300" dur="${dur + 3}s" repeatCount="indefinite"/>
        <animate attributeName="r" values="150;90;150" dur="${dur}s" repeatCount="indefinite"/>
      </circle>
      <circle cx="560" cy="900" r="190" fill="#000">
        <animate attributeName="cy" values="900;260;900" dur="${dur + 5}s" repeatCount="indefinite"/>
      </circle>
      <circle cx="380" cy="640" r="240" fill="#fff" opacity="0.5">
        <animate attributeName="r" values="240;300;240" dur="${dur + 1}s" repeatCount="indefinite"/>
      </circle>
    </g>
    <g transform="translate(360 640)">
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="${dur * 2}s" repeatCount="indefinite"/>
        <rect x="-120" y="-120" width="240" height="240" rx="40" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="10"/>
        <rect x="-60" y="-60" width="120" height="120" rx="24" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="8"/>
      </g>
    </g>
    ${label ? `<text x="360" y="1120" font-family="Helvetica,Arial,sans-serif" font-size="44" font-weight="700"
      fill="rgba(255,255,255,.9)" text-anchor="middle">${label}</text>` : ''}
  </svg>`)
}
