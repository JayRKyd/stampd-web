import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Gift, Plus } from 'lucide-react'
import { SiteShell, StoreButtons, Pass } from '@/components/site/SiteShell'
import { SiteCard } from '@/components/site/SiteCard'
import { useSiteShops, PRO_SHOP, HAND_SHOPS } from '@/lib/siteShops'
import type { Shop } from '@/lib/siteShops'

// The home page. The hero says what Stampd is; the section under it takes the
// colour of one business at a time and shows what its card earns you.

const FAQS = [
  { q: 'Does Stampd cost me anything?', a: 'No. Customers never pay anything. Businesses pay for Stampd; you just collect the rewards.' },
  { q: "What if my favourite spot isn't on Stampd yet?", a: 'Tell them about us. Any business, or independent pro, can be set up in about ten minutes and be live in the app the same day.' },
  { q: 'Do I need internet at the counter?', a: "Just your PIN. Even if the wifi is down, the business can take your PIN and your stamp arrives when they're back online." },
  { q: 'What happens if my barber moves?', a: 'Nothing changes. Your card follows the person, not the chair. Pros on Stampd take their whole book of regulars with them wherever they work.' },
]

const calm = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// ── The showcase: one business at a time, in its own colour ──
function Showcase({ shops, at, setAt, onTouch, sectionRef }: {
  shops: Shop[]
  at: number
  setAt: (i: number) => void
  onTouch: () => void
  sectionRef: React.RefObject<HTMLElement>
}) {
  const shop = shops[at] ?? shops[0]
  const [filled, setFilled] = useState(shop.on)
  const [fresh, setFresh] = useState(false)
  const headline = useRef<HTMLHeadingElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const first = useRef(true)

  // Shrink the headline only when its longest line would leave its column
  const fit = useCallback(() => {
    const h = headline.current
    if (!h || !h.parentElement) return
    h.style.fontSize = ''
    const room = h.parentElement.clientWidth
    let widest = 0
    Array.from(h.children).forEach(s => { widest = Math.max(widest, (s as HTMLElement).offsetWidth) })
    if (room && widest > room) h.style.fontSize = `${parseFloat(getComputedStyle(h).fontSize) * room / widest * 0.985}px`
  }, [])

  useLayoutEffect(() => {
    setFilled(shop.on)
    setFresh(false)
    fit()
    if (first.current) { first.current = false; return }
    if (calm()) return
    card.current?.animate?.(
      [{ transform: 'translateY(26px) rotate(10deg)', opacity: 0 }, { transform: 'rotate(4deg)', opacity: 1 }],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
    headline.current?.animate?.(
      [{ transform: 'translateX(-22px) rotate(-2.5deg)', opacity: 0 }, { transform: 'rotate(-2.5deg)', opacity: 1 }],
      { duration: 340, easing: 'ease-out' },
    )
  }, [shop.id, shop.on, fit])

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    const again = () => { clearTimeout(t); t = setTimeout(fit, 120) }
    window.addEventListener('resize', again)
    document.fonts?.ready.then(fit).catch(() => {})
    return () => { window.removeEventListener('resize', again); clearTimeout(t) }
  }, [fit])

  const left = shop.n - filled
  const stamp = () => {
    onTouch()
    const next = filled >= shop.n ? 0 : filled + 1
    setFilled(next)
    setFresh(next > 0)
  }
  const go = (i: number) => { onTouch(); setAt((i + shops.length) % shops.length) }

  const vars = {
    '--bg': shop.bg, '--ink': shop.ink, '--card': shop.card, '--card-ink': shop.cardInk, '--drop': shop.drop,
  } as CSSProperties

  return (
    <section
      className="hero" ref={sectionRef} style={vars}
      onKeyDown={e => { if (e.key === 'ArrowLeft') go(at - 1); if (e.key === 'ArrowRight') go(at + 1) }}
    >
      <div className="wrap">
        <div className="split">
          <div className="pitch">
            <p className="ask">Stampd gets you</p>
            <div className="fitbox">
              <h2 className="big fit" ref={headline}>{shop.lines.map(l => <span key={l}>{l}</span>)}</h2>
            </div>
            <p className="at">{shop.atPre}<b>{shop.atWho}</b>{shop.atPost}</p>
          </div>
          <div className="object">
            <SiteCard
              shop={shop} filled={filled} fresh={fresh} cardRef={card}
              foot={left > 0 ? `${left} more to get ${shop.reward.toLowerCase()}` : `${shop.reward} unlocked. Show it at the counter.`}
            />
            <button className="btn line" onClick={stamp}><Plus />{left > 0 ? 'Add a stamp' : 'Start a new card'}</button>
          </div>
        </div>
        <div className="switcher">
          <p className="picks-label">{shops.length} of the businesses on Stampd. Pick one to see its card.</p>
          <button className="round" onClick={() => go(at - 1)} aria-label="Previous business"><ArrowLeft /></button>
          <div className="picks">
            {shops.map((s, j) => (
              <button key={s.id} className="pick" aria-label={s.name} aria-pressed={j === at} onClick={() => go(j)}>
                {s.logo ? <img src={s.logo} alt="" /> : <span className="pick-initials">{s.name.slice(0, 2).toUpperCase()}</span>}
              </button>
            ))}
          </div>
          <button className="round" onClick={() => go(at + 1)} aria-label="Next business"><ArrowRight /></button>
        </div>
      </div>
    </section>
  )
}

export default function Landing() {
  const shops = useSiteShops()
  // Open on the second business so the first thing under the cream hero is a strong colour
  const [at, setAt] = useState(1)
  const [auto, setAuto] = useState(true)
  const [openQ, setOpenQ] = useState(0)
  const showcase = useRef<HTMLElement>(null)
  const safeAt = at < shops.length ? at : 0

  // Steps through the businesses on its own until someone touches it
  useEffect(() => {
    if (!auto || calm()) return
    const t = setInterval(() => { if (!document.hidden) setAt(i => (i + 1) % shops.length) }, 6000)
    return () => clearInterval(t)
  }, [auto, shops.length])

  const coffee = shops.find(s => s.id === "deGregory's Fine Foods") ?? HAND_SHOPS[2]
  const pro = shops.find(s => s.id === PRO_SHOP.id) ?? PRO_SHOP
  const proVars = { '--card': '#00605a', '--card-ink': '#f7f2e8' } as CSSProperties

  const seeCard = (j: number) => {
    setAuto(false)
    setAt(j)
    showcase.current?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <SiteShell current="home">
      <main>
        {/* ── What Stampd is ── */}
        <section className="intro">
          <div className="wrap split">
            <div className="pitch">
              <h1 className="big">Full price? <em>Every visit?</em></h1>
              <p className="sub">Every visit to the local spots you already love counts toward a reward. <b>One PIN. Every spot.</b></p>
              <StoreButtons />
              <p className="where">Stampd Bahamas is free for customers. 1,000+ people already carry cards in Grand Bahama and Nassau.</p>
            </div>
            <div className="object">
              <Pass />
              <p className="pass-note">Your PIN. Say it when you pay and your card fills itself.</p>
            </div>
          </div>
        </section>

        <Showcase shops={shops} at={safeAt} setAt={setAt} onTouch={() => setAuto(false)} sectionRef={showcase} />

        {/* ── The reward ── */}
        <section className="band white">
          <div className="wrap two">
            <div className="payoff" aria-hidden="true">
              <div className="alert">
                <span className="tile">{coffee.logo ? <img alt="" src={coffee.logo} /> : null}</span>
                <div><b>Stamp at deGregory's</b><span>14 of 15. One more for your free coffee.</span></div>
              </div>
              <div className="alert">
                <span className="tile">{coffee.logo ? <img alt="" src={coffee.logo} /> : null}</span>
                <div><b>Reward earned</b><span>Your free coffee is ready to claim.</span></div>
              </div>
              <div className="ticket">
                <div><small>Reward</small><div className="big">Free coffee</div><p>deGregory's Fine Foods</p></div>
                <div className="stub"><Gift />Show at the counter</div>
              </div>
            </div>
            <div>
              <h2 className="big">You don't chase the reward. It chases you.</h2>
              <p className="lede">Hit the last stamp and the reward is on your phone before your change hits your hand. Show it at the counter and enjoy. Nothing to print, nothing to remember, nothing to argue about.</p>
            </div>
          </div>
        </section>

        {/* ── Who is on it ── */}
        <section className="band">
          <div className="wrap">
            <div className="list-top">
              <h2 className="big">Stamping now</h2>
              <p>More than 4,400 stamps given and 189 rewards earned so far. Pick one to see its card.</p>
            </div>
            <ul className="rows">
              {shops.map((s, j) => (
                <li key={s.id}>
                  <button className="row" style={{ '--rb': s.bg, '--ri': s.ink } as CSSProperties} onClick={() => seeCard(j)}>
                    <span className={`tile${s.logo ? '' : ' initials'}`}>{s.logo ? <img alt="" src={s.logo} loading="lazy" /> : s.name.slice(0, 2).toUpperCase()}</span>
                    <span><span className="row-name">{s.name}</span><br /><span className="row-where">{s.where}</span></span>
                    <span className="row-deal"><b>{s.dealCount}</b>{s.dealFor}</span>
                    <span className="row-go">See the card <ArrowUpRight /></span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="after">Is your regular spot missing? Tell them about us.</p>
          </div>
        </section>

        {/* ── Pros ── */}
        <section className="band navy">
          <div className="wrap two">
            <div>
              <h2 className="big">The card follows the pro, <em>not the address.</em></h2>
              <p className="lede">When your barber moves chairs, the card moves too, and so does every regular on it. Same for every braider, nail tech and trainer on Stampd. Find yours under the Pros tab.</p>
            </div>
            <SiteCard shop={pro} filled={6} sub="Barber · Regent Centre East" foot="4 more to get 25% off" style={proVars} />
          </div>
        </section>

        {/* ── Questions ── */}
        <section className="band white">
          <div className="wrap faq">
            <h2 className="big">Frequently asked questions</h2>
            <div className="qa">
              {FAQS.map(({ q, a }, i) => (
                <details key={q} open={openQ === i}>
                  <summary onClick={e => { e.preventDefault(); setOpenQ(openQ === i ? -1 : i) }}>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── Get the app ── */}
        <section className="band teal closer" id="download">
          <div className="wrap">
            <h2 className="big">Your favourite spots <em>owe you one.</em></h2>
            <p className="lede" style={{ margin: 0 }}>Download Stampd, get your PIN, and start collecting on your next visit.</p>
            <StoreButtons />
          </div>
        </section>

        <div className="ownerline">
          <div className="wrap">
            <Link to="/merchants">
              <span>Own a business? <em>Give your customers a reason to come back.</em></span>
              <span>For businesses <ArrowRight /></span>
            </Link>
          </div>
        </div>
      </main>
    </SiteShell>
  )
}
