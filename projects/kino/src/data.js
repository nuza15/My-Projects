// Made-up films for the demo. art drives the generated poster in Poster.jsx.
export const FILMS = [
  { id: 'harbor', title: 'Neon Harbor', genre: 'Sci-fi', mins: 124, rating: 4.6, age: '12+', tagline: 'The city never sleeps. Neither does she.', blurb: 'A dock engineer finds a signal under the sea that rewrites the city lights every night at midnight.', art: { kind: 'city', a: '#ff3d8b', b: '#2b1b6b', c: '#26e0ff' }, formats: ['2D', 'IMAX'] },
  { id: 'orchard', title: 'The Last Orchard', genre: 'Drama', mins: 112, rating: 4.4, age: '12+', tagline: 'Some roots never let go.', blurb: 'Three sisters return to Kakheti for one final harvest before the family orchard is sold.', art: { kind: 'sun', a: '#f6b04a', b: '#7a1f2b', c: '#2f5d3a' }, formats: ['2D'] },
  { id: 'tigers', title: 'Paper Tigers', genre: 'Animation', mins: 96, rating: 4.8, age: 'All', tagline: 'Fold. Roar. Repeat.', blurb: 'An origami tiger comes to life and helps a shy kid win the school talent show.', art: { kind: 'tiger', a: '#ff8a1f', b: '#fff1d6', c: '#1b1b1b' }, formats: ['2D', '3D'] },
  { id: 'train', title: 'Night Train to Batumi', genre: 'Thriller', mins: 118, rating: 4.3, age: '16+', tagline: 'Eleven passengers. One secret. No stops.', blurb: 'A journalist on the overnight train realises the stranger in seat 12 has been following her for years.', art: { kind: 'train', a: '#1f2a44', b: '#e8b04a', c: '#a3122e' }, formats: ['2D', 'IMAX'] },
  { id: 'laugh', title: 'Laugh Track', genre: 'Comedy', mins: 101, rating: 4.1, age: '12+', tagline: 'Live from the worst sitcom ever made.', blurb: 'A failing TV crew has one week to make the funniest show in the country, with a cast of amateurs.', art: { kind: 'mic', a: '#ffd23f', b: '#ff4f7b', c: '#1a0710' }, formats: ['2D'] },
  { id: 'tide', title: 'Tidewater', genre: 'Adventure', mins: 131, rating: 4.5, age: '12+', tagline: 'The map was never meant to be found.', blurb: 'Two divers chase an old pirate map along the Black Sea coast before a storm closes in.', art: { kind: 'wave', a: '#1fa6a6', b: '#0b2a3a', c: '#f6ead8' }, formats: ['2D', 'IMAX', '3D'] },
]

export const TIMES = ['11:40', '14:15', '17:00', '19:30', '22:10']
export const ROWS = 'ABCDEFGH'.split('')
export const SEATS = 12
export const PRICE = { std: 14, vip: 22, extra: { '2D': 0, '3D': 4, IMAX: 6 } }
export const SNACKS = [
  { id: 'pop', name: 'Salted popcorn', price: 9, art: 'pop' },
  { id: 'sweet', name: 'Caramel popcorn', price: 11, art: 'pop2' },
  { id: 'soda', name: 'Lemonade', price: 6, art: 'cup' },
  { id: 'nachos', name: 'Nachos', price: 10, art: 'nachos' },
]
