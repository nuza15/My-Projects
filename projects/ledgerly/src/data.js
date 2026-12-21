// Sample data, generated the same way every time.
export const CATS = { Housing: '#a78bfa', Food: '#34d399', Transport: '#38bdf8', Shopping: '#f472b6', Fun: '#fbbf24', Health: '#fb7185' }
const NAMES = {
  Housing: ['Rent', 'Electricity', 'Internet'], Food: ['Grocery store', 'Bakery', 'Coffee', 'Lunch out'],
  Transport: ['Metro card', 'Taxi', 'Fuel'], Shopping: ['Clothing', 'Bookshop', 'Online order'],
  Fun: ['Cinema', 'Game store', 'Concert'], Health: ['Pharmacy', 'Gym membership'],
}
export const MONTHS = [
  { key: '2026-10', label: 'October 2026', days: 31 },
  { key: '2026-11', label: 'November 2026', days: 30 },
  { key: '2026-12', label: 'December 2026', days: 31 },
]
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647) }

export function monthData(m, i) {
  const r = rng(97 + i * 131)
  const tx = [
    { id: `${m.key}-s`, day: 1, name: 'Salary', cat: 'Income', amount: 2400 },
    { id: `${m.key}-f`, day: 15, name: 'Freelance project', cat: 'Income', amount: 300 + Math.round(r() * 500) },
    { id: `${m.key}-r`, day: 2, name: 'Rent', cat: 'Housing', amount: -750 },
  ]
  const cats = Object.keys(NAMES)
  for (let k = 0; k < 26; k++) {
    const c = cats[Math.floor(r() * cats.length)]
    const n = NAMES[c][Math.floor(r() * NAMES[c].length)]
    if (n === 'Rent') continue
    const base = { Housing: 60, Food: 25, Transport: 12, Shopping: 55, Fun: 30, Health: 35 }[c]
    tx.push({ id: `${m.key}-${k}`, day: 1 + Math.floor(r() * m.days), name: n, cat: c, amount: -Math.round(base * (0.4 + r() * 1.4)) })
  }
  return tx
}

// Monthly budget per category.
export const BUDGETS = { Housing: 900, Food: 250, Transport: 120, Shopping: 300, Fun: 150, Health: 120 }
