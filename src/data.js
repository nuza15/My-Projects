// ─────────────────────────────────────────────────────────────
//  All of the site's text lives here. Edit this file to update it.
// ─────────────────────────────────────────────────────────────

export const PROFILE = {
  first: 'Nutsa',
  last: 'Razmadze',
  role: 'React developer',
  location: 'Tbilisi, Georgia',
  email: 'nutsa.raz.business@gmail.com',
  bio: "I'm a passionate and detail-oriented individual with a strong interest in coding.",
  bio2: 'My work reflects creativity, consistency, and a drive to keep learning.',
}

export const SOCIALS = [
  { name: 'GitHub', icon: 'github', handle: 'nuza15', status: 'pushing commits', href: 'https://github.com/nuza15' },
  { name: 'LinkedIn', icon: 'linkedin', handle: 'Nuca Razmadze', status: 'open to opportunities', href: 'https://www.linkedin.com/in/nuca-razmadze-ab955536a/' },
  { name: 'Instagram', icon: 'instagram', handle: '_nuca_oof', status: 'posting things', href: 'https://www.instagram.com/_nuca_oof/' },
  { name: 'Facebook', icon: 'facebook', handle: 'nuca.oof', status: 'say hi', href: 'https://www.facebook.com/nuca.oof/' },
]

// On GitHub Pages each project lives next to the portfolio (./shop/ and so on).
const live = (dir, artifact) => (import.meta.env.VITE_PAGES ? `./${dir}/` : `https://claude.ai/artifact/${artifact}`)

// `art` picks the card illustration in Cards.jsx, `g` the card's colours (each matches that project's own palette).
export const PROJECTS = [
  {
    title: 'Personal portfolio',
    kind: 'Website',
    year: '2025',
    art: 'portfolio',
    g: 'linear-gradient(135deg,#ff2bd6,#7b2bff)',
    look: 'Dark pine and rose, smooth scrolling',
    blurb: 'My first one-page portfolio with a loader, smooth scrolling, a custom cursor, a palette picker and a working contact form.',
    tags: ['React 19', 'Tailwind CSS', 'Framer Motion', 'Lenis'],
    href: 'https://nuza15.github.io/Nutsa-s-Portfolio/',
  },
  {
    title: 'Clay & Leaf',
    kind: 'E-commerce',
    year: '2026',
    art: 'shop',
    g: 'linear-gradient(135deg,#c4643f,#8a9a78)',
    look: 'Earthy terracotta, sage and serif type',
    blurb: 'A plant and ceramics shop with filters, search, sorting, a quick-view popup, a wishlist and a slide-out cart. Items fly into the cart and the leaves sway.',
    tags: ['React', 'Tailwind CSS', 'useMemo', 'localStorage'],
    href: live('shop', 'MZUixYYTTwyb4GBFw8Aut9'),
  },
  {
    title: 'Ledgerly',
    kind: 'Fintech dashboard',
    year: '2026',
    art: 'finance',
    g: 'linear-gradient(135deg,#0a0f1c,#34d399)',
    look: 'Dark mode, emerald and violet data colours',
    blurb: 'A finance dashboard with count-up numbers, a self-drawing balance chart, budgets per category, a savings goal ring, and transactions you can add and search.',
    tags: ['React', 'SVG charts', 'ResizeObserver', 'Forms'],
    href: live('ledgerly', 'VsDEGqVB1jbxobcgDn1Hup'),
  },
  {
    title: 'Wander',
    kind: 'Travel planner',
    year: '2026',
    art: 'travel',
    g: 'linear-gradient(135deg,#4aa8ff,#ffd23f)',
    look: 'Sunny sky blue, yellow and rounded type',
    blurb: 'Plan a road trip around Georgia: filter places by vibe, add and reorder stops, and watch the route, dates and budget update. Try Surprise me.',
    tags: ['React', 'Date maths', 'Derived state', 'localStorage'],
    href: live('wander', 'Nhj4xJSHWxbDUZwvxAngEk'),
  },
  {
    title: 'PULSE',
    kind: 'Fitness app',
    year: '2026',
    art: 'fitness',
    g: 'linear-gradient(135deg,#0d0d0d,#ff5a1f)',
    look: 'Brutalist black, blaze orange, mono type',
    blurb: 'An interval timer with presets, a custom mode, beeps and a beating ring, plus a set-by-set log, session history, a weekly streak and confetti.',
    tags: ['React', 'Timers', 'Web Audio', 'Confetti'],
    href: live('pulse', 'PTCmzP8N3hoNdydaPAaQ6q'),
  },
  {
    title: 'Tidy',
    kind: 'Productivity',
    year: '2026',
    art: 'kanban',
    g: 'linear-gradient(135deg,#2f5bff,#e6e8ee)',
    look: 'Crisp white with electric blue',
    blurb: 'A kanban board with smooth animated card moves, drag and drop, priorities, tags, inline editing, search and undo.',
    tags: ['React', 'View Transitions', 'Drag and drop', 'CRUD'],
    href: live('tidy', 'Nz7HxeJBWjQYQaBEDXWFHq'),
  },
  {
    title: 'Groove',
    kind: 'Music player',
    year: '2026',
    art: 'music',
    g: 'linear-gradient(135deg,#ff3d81,#7c5cff)',
    look: 'Dark glass with a shifting neon aurora',
    blurb: 'A music player where every song is synthesized live with the Web Audio API. Spinning vinyl, a real-time visualizer, likes, moods, shuffle and repeat.',
    tags: ['React', 'Web Audio', 'Canvas', 'Keyboard controls'],
    href: live('groove', 'NEpefCdvjrrpC7SDoB5Sob'),
  },
  {
    title: 'Saffron',
    kind: 'Recipe site',
    year: '2026',
    art: 'recipe',
    g: 'linear-gradient(135deg,#e4572e,#f3b61f)',
    look: 'Warm editorial: tomato, mustard, big serif',
    blurb: 'Georgian favourites and weeknight dishes. Scale servings, tick off ingredients, build a shopping list and cook step by step with timers.',
    tags: ['React', 'Derived state', 'Wake Lock', 'localStorage'],
    href: live('saffron', 'Mpf6m4TSzr3zuXPEhqnH29'),
  },
  {
    title: 'Flipside',
    kind: 'Game',
    year: '2026',
    art: 'game',
    g: 'linear-gradient(135deg,#ff8fab,#7ee8c4)',
    look: 'Neo-brutalist pastels, thick outlines',
    blurb: 'A memory card game with 3D flips, three levels, combos, a peek power-up, sound effects, star ratings and best scores.',
    tags: ['React', 'CSS 3D', 'Game state', 'Web Audio'],
    href: live('flipside', 'S1Y7gsP9RjoyUgb1iBCvVf'),
  },
  {
    title: 'Nimbus',
    kind: 'Weather app',
    year: '2026',
    art: 'weather',
    g: 'linear-gradient(135deg,#4f7cff,#9fd3ff)',
    look: 'Glass over animated skies that match the weather',
    blurb: 'Weather for ten cities with skies that change with the conditions and local time: rain, snow, fog, storms and stars. Hourly chart and 7-day view.',
    tags: ['React', 'Canvas particles', 'Intl time zones', 'SVG charts'],
    href: live('nimbus', 'UatQyeP5krhFUbobpg3ULc'),
  },
  {
    title: 'Anbani',
    kind: 'Learning app',
    year: '2026',
    art: 'learn',
    g: 'linear-gradient(135deg,#d7263d,#f2b134)',
    look: 'Warm paper, Georgian red and gold, bold serif',
    blurb: 'Learn the 33 letters of the Georgian alphabet with flip-through cards, quick quizzes, XP, combos and a streak. You can even write your name in Georgian.',
    tags: ['React', 'Quiz logic', 'Unicode', 'localStorage'],
    href: live('anbani', 'UgT2ZdpimxUZx5nxMD44Vs'),
  },
  {
    title: 'Kino',
    kind: 'Cinema booking',
    year: '2026',
    art: 'cinema',
    g: 'linear-gradient(135deg,#1a0710,#e8b04a)',
    look: 'Velvet red and gold, art deco type',
    blurb: 'Book a film night: pick a showtime, choose seats on a live seat map, add popcorn and get an animated ticket with a barcode.',
    tags: ['React', 'Multi-step flow', 'Seat map', 'SVG posters'],
    href: live('kino', 'T7GasB5bLgNQpW4ub3tQU1'),
  },
]

// level: 3 advanced, 2 intermediate, 1 learning
export const SKILLS = [
  ['React', 3], ['JavaScript', 3], ['HTML', 3], ['CSS', 3], ['Tailwind CSS', 3],
  ['C++', 2], ['Java', 2], ['MySQL', 2], ['Scratch', 2],
  ['Python', 1], ['Kotlin', 1], ['C#', 1],
]

export const LANGUAGES = [
  { name: 'Georgian', level: 'Native', value: 10 },
  { name: 'English', level: 'C1', value: 8 },
  { name: 'Russian', level: 'C1', value: 8 },
  { name: 'French', level: 'B1', value: 5 },
]

export const HOBBIES = [
  { label: 'Volleyball', icon: 'ball' },
  { label: 'Knitting', icon: 'yarn' },
  { label: 'Video games', icon: 'gamepad' },
  { label: 'Spontaneous shopping trips', icon: 'bag' },
]

export const EXPERIENCE = {
  place: 'Cesko, Election Day',
  role: 'Technical assistance',
  year: '2024',
  // `badge` is the achievement name shown above each point
  points: [
    { badge: 'Flawless trainee', icon: 'trophy', text: 'Finished three to four months of rigorous training, receiving a flawless score of ten out of ten on every test.' },
    { badge: 'Double duty', icon: 'pin', text: 'On election day, I concurrently offered technical assistance in two different districts, at the same time.' },
    { badge: 'Zero issues', icon: 'shield', text: 'Made sure that all of the machinery and equipment ran well, with no issues being reported during the event.' },
    { badge: 'Right on time', icon: 'clock', text: 'Displayed outstanding professionalism and timeliness throughout the day.' },
    { badge: 'System expert', icon: 'chip', text: 'Used extensive technical system knowledge to ensure seamless and effective electoral procedures.' },
  ],
}
