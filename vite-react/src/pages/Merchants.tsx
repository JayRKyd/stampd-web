import { useEffect, useRef, useState } from 'react'
import { Banknote, Check, FileText, Gift, Monitor } from 'lucide-react'
import { SiteShell } from '@/components/site/SiteShell'
import { useSiteShops } from '@/lib/siteShops'
import { createClient } from '@/lib/supabase/client'
import { whatsappHref } from '@/lib/support'

// The page for business owners: what Stampd does at the counter, the price,
// what is in it, proof that it works, and how to start.

const PHONE_DISPLAY = '(242) 533-0878'
const PIN = '421867'

const INCLUDED = [
  'Unlimited stamps and customers',
  'Your card, your colours, your reward',
  "Specials sent to your regulars' phones",
  'Gift cards you sell at the counter',
  'Staff logins, so you know who stamped',
  'Reminders to customers who drift off',
  'Works when the wifi drops',
  'Your business listed in the app for everyone',
]

const PROOF = [
  { big: '1,000+', small: 'customers already carrying cards' },
  { big: '3 in 10', small: 'customers come back for repeat visits' },
  { big: '79', small: 'customers stamped at one business in a single week' },
]

const calm = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// The counter screen typing a PIN and adding a stamp. It plays when the page
// opens and again every ten seconds.
function CounterDemo() {
  const [typed, setTyped] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (calm()) { setTyped(6); setDone(true); return }
    let timers: ReturnType<typeof setTimeout>[] = []
    const play = () => {
      timers.forEach(clearTimeout)
      timers = []
      setTyped(0)
      setDone(false)
      for (let k = 0; k < 6; k++) timers.push(setTimeout(() => setTyped(k + 1), 500 + k * 260))
      timers.push(setTimeout(() => setDone(true), 500 + 5 * 260 + 380))
    }
    play()
    const loop = setInterval(() => { if (!document.hidden) play() }, 10000)
    return () => { clearInterval(loop); timers.forEach(clearTimeout) }
  }, [])

  return (
    <div className="counter" role="img" aria-label="The counter screen: a customer's PIN is typed and a stamp is added">
      <div className="counter-top"><b>Issue stamp</b><span className="chip">Marcus is stamping</span></div>
      <div>
        <p className="tag">Customer PIN</p>
        <div className="cells">
          {PIN.split('').map((d, k) => (
            <div key={k} className={`cell${k < typed ? ' in' : ''}`}>{k < typed ? <span>{d}</span> : null}</div>
          ))}
        </div>
      </div>
      <div className={`done${done ? ' show' : ''}`}>
        <i>&#10003;</i>
        <div><b>Stamp added</b><span>Tania Rolle &middot; 7 of 10</span></div>
      </div>
    </div>
  )
}

// "Request a spot": writes to the waitlist, the same as the form it replaces
function SpotForm() {
  const [business, setBusiness] = useState('')
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const [error, setError] = useState('')
  const emailBox = useRef<HTMLInputElement>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const cleaned = email.trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleaned)) {
      setError('Add an email address so we can reach you.')
      emailBox.current?.focus()
      return
    }
    setState('loading')
    setError('')
    const { error: insErr } = await createClient().from('waitlist').insert({
      email: cleaned, business_name: business.trim() || null, audience: 'merchant',
    })
    // 23505 = already on the list, which is a yes, not an error
    if (insErr && insErr.code !== '23505') {
      setState('idle')
      setError('That did not go through. Check your connection and try again.')
      return
    }
    setState('done')
  }

  if (state === 'done') {
    return (
      <div className="form-done" role="status">
        <i>&#10003;</i>
        <div><b>Got it.</b><span>Someone from Stampd will reach out within a day to set up your card.</span></div>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <label htmlFor="bizName">Business name
        <input id="bizName" type="text" placeholder="Your business" autoComplete="organization" value={business} onChange={e => setBusiness(e.target.value)} />
      </label>
      <label htmlFor="bizEmail">Email
        <input id="bizEmail" ref={emailBox} type="email" placeholder="you@email.com" autoComplete="email" value={email} onChange={e => { setEmail(e.target.value); setError('') }} />
      </label>
      <button className="btn" type="submit" disabled={state === 'loading'}>{state === 'loading' ? 'Sending…' : 'Request a spot'}</button>
      {error ? <p className="form-msg bad" role="alert">{error}</p> : null}
    </form>
  )
}

export default function Merchants() {
  const shops = useSiteShops()
  const toForm = (e: React.MouseEvent) => {
    e.preventDefault()
    document.getElementById('founding')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <SiteShell current="businesses">
      <main>
        <section className="bhero">
          <div className="wrap split">
            <div className="pitch">
              <p className="ask">A loyalty card on your customers' phones.</p>
              <h1 className="big">Give your customers <em>a reason to come back.</em></h1>
              <p className="sub">Ads buy you a new customer. Stampd brings back the ones you have, and lets your regulars hear from you first. All of it for <b>$50 a month</b>.</p>
              <div className="actions">
                <a className="btn" href="#founding" onClick={toForm}>Get your business on Stampd</a>
              </div>
            </div>
            <div className="object">
              <CounterDemo />
            </div>
          </div>
        </section>

        <section className="band white">
          <div className="wrap">
            <h2 className="big">A stamp takes five seconds.</h2>
            <div className="steps">
              <div className="step">
                <div className="n">1</div><h3>They say their PIN</h3><p>It's in the free app on their phone.</p>
                <div className="show"><b className="mono">421 867</b><span>Tania's PIN</span></div>
              </div>
              <div className="step">
                <div className="n">2</div><h3>You type it in</h3><p>Any phone or tablet. No scanner, no hardware.</p>
                <div className="show"><Check />Stamp added <span>7 of 10</span></div>
              </div>
              <div className="step">
                <div className="n">3</div><h3>They come back</h3><p>For the reward. Every stamp puts it closer.</p>
                <div className="show"><Gift />Reward earned <span>10 of 10</span></div>
              </div>
            </div>
          </div>
        </section>

        <section className="band teal price">
          <div className="wrap two">
            <h2 className="big">All this for <em>$50 a month.</em></h2>
            <div>
              <ul className="nos">
                <li><span><FileText /></span>No contract</li>
                <li><span><Monitor /></span>No hardware</li>
                <li><span><Banknote /></span>No setup fee</li>
              </ul>
              <p>The first 10 businesses keep $50 a month for life. After that it is $75. We set your card up with you, and it is in the app the same day.</p>
              <div className="actions" style={{ marginTop: 22 }}>
                <a className="btn" href="#founding" onClick={toForm}>Request a spot</a>
              </div>
            </div>
          </div>
        </section>

        <section className="band white">
          <div className="wrap two" style={{ alignItems: 'start' }}>
            <h2 className="big">One price. Everything in it.</h2>
            <ul className="gets">
              {INCLUDED.map(item => <li key={item}><Check />{item}</li>)}
            </ul>
          </div>
        </section>

        <section className="band">
          <div className="wrap">
            <h2 className="big">Working in Grand Bahama and Nassau.</h2>
            <div className="proof">
              {PROOF.map(p => <div key={p.big}><b>{p.big}</b><span>{p.small}</span></div>)}
            </div>
            <div className="logos">
              <span>On Stampd today</span>
              {shops.filter(s => s.logo).map(s => (
                <span className="tile" key={s.id} title={s.name}><img src={s.logo!} alt={s.name} loading="lazy" /></span>
              ))}
            </div>
          </div>
        </section>

        <section className="band teal start" id="founding">
          <div className="wrap two">
            <div>
              <h2 className="big">Get your business on Stampd.</h2>
              <p className="lede">Call or message and we'll set up your card together. Or leave your details and someone from Stampd will reach out within a day.</p>
              <p className="phone">
                {whatsappHref
                  ? <a href={whatsappHref} target="_blank" rel="noopener noreferrer">{PHONE_DISPLAY}</a>
                  : PHONE_DISPLAY}
              </p>
              <p className="lede" style={{ margin: 0 }}>Call or WhatsApp</p>
            </div>
            <SpotForm />
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
