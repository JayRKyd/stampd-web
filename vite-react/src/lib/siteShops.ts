import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { isLightColor, shade } from '@/lib/cardPreview'

// The businesses shown on the public site: the showcase on the home page, the
// "Stamping now" list, and the logo row on the business page.
//
// The eight below are written by hand so each has a headline that reads well
// ("A free smoothie", not "Free 12oz Smoothie"). The live directory then
// refreshes their logo, colour and stamp count, drops any that have left, and
// adds businesses that joined since, with a headline made from their reward.

const CREAM = '#f7f2e8'
const NIGHT = '#1a2b2a'
const TEAL = '#00605a'
const LOGOS = 'https://ydffxgnuljyvtbpexkkv.supabase.co/storage/v1/object/public/merchant-assets/merchants'

export interface Shop {
  /** business_name exactly as the directory returns it */
  id: string
  name: string
  cat: string
  where: string
  logo: string | null
  /** page colour behind the showcase = the business's card colour */
  bg: string
  ink: string
  /** the card is inverted so it stands off the page */
  card: string
  cardInk: string
  drop: string
  icon: string
  n: number
  on: number
  lines: string[]
  reward: string
  /** "10 stamps" + " for a free 12oz smoothie" */
  dealCount: string
  dealFor: string
  /** "at" + bold name + the rest */
  atPre: string
  atWho: string
  atPost: string
}

function colours(bg: string, over: { ink?: string; cardInk?: string } = {}) {
  const light = isLightColor(bg)
  const ink = over.ink ?? (light ? NIGHT : CREAM)
  return { bg, ink, card: ink, cardInk: over.cardInk ?? bg, drop: shade(bg, 0.6) }
}

type Hand = Omit<Shop, 'bg' | 'ink' | 'card' | 'cardInk' | 'drop'> & { color: string; ink?: string; cardInk?: string }

const HAND: Hand[] = [
  {
    id: 'Livity', name: 'Livity', cat: 'Health & Wellness', where: 'Rayvin Mall, Grand Bahama',
    logo: `${LOGOS}/ea72d291-2611-49df-9d37-d8a0eb029bc6/logo.jpg`, color: '#00605a', icon: 'beer', n: 10, on: 7,
    lines: ['A free', 'smoothie'], reward: 'Free 12oz smoothie', dealCount: '10 stamps', dealFor: ' for a free 12oz smoothie',
    atPre: 'at ', atWho: 'Livity', atPost: ', after 10 stamps. 480 people already carry this card.',
  },
  {
    id: 'Streatery/sushiva', name: 'Streatery / Sushiva', cat: 'Food & Dining', where: 'East Mall Drive, Grand Bahama',
    logo: `${LOGOS}/3f966026-be07-41fa-b0f8-16f783d71ce2/logo.png`, color: '#ffcc15', icon: 'kitchen', n: 10, on: 8,
    lines: ['A free', 'sushi roll'], reward: 'Free sushi roll', dealCount: '10 stamps', dealFor: ' for a free sushi roll',
    atPre: 'at ', atWho: 'Streatery and Sushiva', atPost: ', after 10 stamps. Chicken, shrimp or conch.',
  },
  {
    id: "deGregory's Fine Foods", name: "deGregory's Fine Foods", cat: 'Coffee & Drinks', where: 'Lucaya Shopping Center, Grand Bahama',
    logo: `${LOGOS}/0e4658da-93e3-4d33-9694-85f0e83ad30a/logo.jpg`, color: '#3e2723', ink: '#f3e6d0', icon: 'coffee', n: 15, on: 12,
    lines: ['Free', 'coffee'], reward: 'Free coffee', dealCount: '15 stamps', dealFor: ' for a free coffee',
    atPre: 'at ', atWho: "deGregory's Fine Foods", atPost: ', after 15 stamps.',
  },
  {
    id: 'Taqueria Don Flamingo', name: 'Taqueria Don Flamingo', cat: 'Food & Dining', where: 'Marshall Road, Nassau',
    logo: `${LOGOS}/8f4ca0c1-6d82-41b0-a8ff-96bc740d2578/logo.png`, color: '#00605a', icon: 'star', n: 10, on: 6,
    lines: ['4 tacos', '& a drink'], reward: '4 tacos and a drink', dealCount: '10 stamps', dealFor: ' for 4 tacos and a drink',
    atPre: 'at ', atWho: 'Taqueria Don Flamingo', atPost: ' in Nassau, after ten $20 purchases.',
  },
  {
    id: 'Lotus Healing Massage Therapy and Bodywork', name: 'Lotus Healing', cat: 'Massage Therapy & Bodywork', where: 'Seahorse Road, Grand Bahama',
    logo: `${LOGOS}/2cbb41cd-b572-4882-b4dd-ec2e6edef8f2/logo.png`, color: '#6f5fc2', cardInk: '#4b3da0', icon: 'star', n: 4, on: 2,
    lines: ['30% off'], reward: '30% off', dealCount: '4 sessions', dealFor: ' for 30% off',
    atPre: 'at ', atWho: 'Lotus Healing Massage Therapy and Bodywork', atPost: ', after 4 sessions.',
  },
  {
    id: 'The Snack Spot', name: 'The Snack Spot', cat: 'Retail', where: 'West Mall Drive, Grand Bahama',
    logo: `${LOGOS}/273fed48-52a3-4402-afa8-f203ec060e1b/logo.jpg`, color: '#3e2723', ink: '#f3e6d0', icon: 'star', n: 10, on: 7,
    lines: ['10% off'], reward: '10% off', dealCount: '10 stamps', dealFor: ' for 10% off',
    atPre: 'at ', atWho: 'The Snack Spot', atPost: ', after 10 stamps.',
  },
  {
    id: 'Drezzydabarber', name: 'Drezzydabarber', cat: 'Barber', where: 'Regent Centre East, Grand Bahama',
    logo: `${LOGOS}/bc8cbe5e-8e33-4654-93cc-f228a3e1d3a4/logo.png`, color: '#00605a', icon: 'scissors', n: 10, on: 6,
    lines: ['25% off', 'a cut'], reward: '25% off', dealCount: '10 stamps', dealFor: ' for 25% off, 10% off at five',
    atPre: 'with ', atWho: 'Drezzydabarber', atPost: ', after 10 stamps. You get 10% off at five.',
  },
  {
    id: 'The Frost Goddess Bakeshop', name: 'The Frost Goddess Bakeshop', cat: 'Bakery', where: 'Mack Town, Grand Bahama',
    logo: `${LOGOS}/803cd1ec-e956-4fb8-aa2c-b5833854f380/logo.jpg`, color: '#f9d3e0', ink: '#5a1235', icon: 'star', n: 5, on: 3,
    lines: ['A dozen', 'cupcakes'], reward: 'A dozen cupcakes', dealCount: '5 orders', dealFor: ' for a free dozen cupcakes',
    atPre: 'at ', atWho: 'The Frost Goddess Bakeshop', atPost: ', after 5 orders.',
  },
]

function build(h: Hand): Shop {
  const { color, ink, cardInk, ...rest } = h
  return { ...rest, ...colours(color, { ink, cardInk }) }
}

export const HAND_SHOPS: Shop[] = HAND.map(build)

/** The pro shown in "The card follows the pro": drawn in its own colour, as in the app. */
export const PRO_SHOP: Shop = HAND_SHOPS.find(s => s.id === 'Drezzydabarber')!

interface DirEntry {
  business_name: string
  category: string | null
  logo_url: string | null
  card_color: string | null
  stamp_icon: string | null
  stamp_count_required: number | null
  reward_title: string | null
}

// Test and demo businesses never belong on the public site. Coffee Bar 242 is
// hidden by name because it is in the live directory but should not be shown.
const HIDDEN = /test|demo|island cutz|coffee bar 242/i

function twoLines(text: string): string[] {
  const words = text.trim().split(/\s+/)
  if (words.length < 2 || text.length <= 10) return [text.trim()]
  let best = 1
  let bestGap = Infinity
  for (let i = 1; i < words.length; i++) {
    const gap = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length)
    if (gap < bestGap) { bestGap = gap; best = i }
  }
  return [words.slice(0, best).join(' '), words.slice(best).join(' ')]
}

function fromDirectory(e: DirEntry): Shop {
  const n = Math.min(Math.max(e.stamp_count_required ?? 10, 3), 15)
  const reward = (e.reward_title ?? 'A reward').trim()
  const color = /^#[0-9a-fA-F]{6}$/.test(e.card_color ?? '') ? (e.card_color as string) : TEAL
  return {
    id: e.business_name, name: e.business_name, cat: e.category ?? 'On Stampd', where: e.category ?? '',
    logo: e.logo_url, icon: e.stamp_icon ?? 'star', n, on: Math.max(1, Math.round(n * 0.6)),
    lines: twoLines(reward), reward, dealCount: `${n} stamps`, dealFor: ` for ${reward.charAt(0).toLowerCase()}${reward.slice(1)}`,
    atPre: 'at ', atWho: e.business_name, atPost: `, after ${n} stamps.`,
    ...colours(color),
  }
}

function merge(rows: DirEntry[]): Shop[] {
  const live = rows.filter(r => r?.business_name && !HIDDEN.test(r.business_name))
  if (live.length === 0) return HAND_SHOPS
  const byName = new Map(live.map(r => [r.business_name, r]))
  const known = new Set(HAND.map(h => h.id))
  const kept = HAND.filter(h => byName.has(h.id)).map(h => {
    const r = byName.get(h.id)!
    // The logo is the one thing a business changes that is safe to take as it comes
    return build({ ...h, logo: r.logo_url ?? h.logo })
  })
  const added = live.filter(r => !known.has(r.business_name) && r.reward_title).map(fromDirectory)
  const all = [...kept, ...added]
  return all.length ? all : HAND_SHOPS
}

/** The hand-written eight straight away, then the live directory once it answers. */
export function useSiteShops(): Shop[] {
  const [shops, setShops] = useState<Shop[]>(HAND_SHOPS)
  useEffect(() => {
    let alive = true
    supabase.rpc('get_public_directory').then(
      ({ data }) => { if (alive && Array.isArray(data)) setShops(merge(data as DirEntry[])) },
      () => { /* keep the hand-written list */ },
    )
    return () => { alive = false }
  }, [])
  return shops
}
