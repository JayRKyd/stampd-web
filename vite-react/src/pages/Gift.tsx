import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useParams } from 'react-router-dom'
import { Smartphone } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/support'
import { isLightColor, shade } from '@/lib/cardPreview'
import { SiteShell } from '@/components/site/SiteShell'

// The link in the gift card email or message. Shows the gift before anyone is
// asked to sign up, then points at the app. The page takes the colour of the
// business that sold the card.

interface Preview {
  business_name: string; logo_url: string | null; card_color: string
  for_name: string | null; from_name: string | null; note: string | null
  amount_cents: number; status: string; expires_at: string | null
}

const CREAM = '#f7f2e8'
const NIGHT = '#1a2b2a'
const TEAL = '#00605a'
const money = (cents: number) => `$${(cents / 100).toFixed(2)}`
const dollars = (cents: number) => (cents % 100 === 0 ? `$${cents / 100}` : money(cents))

export default function Gift() {
  const { code = '' } = useParams<{ code: string }>()
  const clean = code.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
  const pretty = clean.length > 4 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : clean
  const deepLink = `stampd://g/${clean}`
  const [preview, setPreview] = useState<Preview | null | 'missing'>(null)

  useEffect(() => {
    if (clean.length !== 8) { setPreview('missing'); return }
    createClient().rpc('gift_card_preview', { p_code: clean }).then(({ data }) => {
      setPreview(data?.ok ? (data as Preview) : 'missing')
    })
  }, [clean])

  const p = preview && preview !== 'missing' ? preview : null
  const claimed = p ? p.status !== 'unclaimed' : false
  const shop = p?.business_name ?? 'the business'

  // The page is the business's colour; the card is the opposite so it stands off it
  const bg = p && /^#[0-9a-fA-F]{6}$/.test(p.card_color ?? '') ? p.card_color : TEAL
  const ink = isLightColor(bg) ? NIGHT : CREAM
  const vars = {
    '--bg': bg, '--ink': ink, '--card': ink, '--card-ink': bg, '--drop': shade(bg, 0.6),
    '--nav-bg': bg, '--nav-ink': ink, '--nav-cta': ink,
  } as CSSProperties

  const who = p ? [p.for_name ? `FOR ${p.for_name.toUpperCase()}` : null, p.from_name ? `FROM ${p.from_name.toUpperCase()}` : null].filter(Boolean).join(' · ') : ''

  return (
    <SiteShell style={vars}>
      <main>
        <section className="giftpage">
          <div className="wrap split">
            <div>
              <p className="ask">{p?.from_name ? `${p.from_name} sent you a gift card` : "You've got a gift card"}</p>
              <h1 className="big" style={{ marginTop: 18 }}>
                {p
                  ? claimed
                    ? <>This gift card <em>has already been added.</em></>
                    : <>{dollars(p.amount_cents)} at {p.business_name}, <em>waiting for you.</em></>
                  : <>Someone sent you <em>a gift card on Stampd.</em></>}
              </h1>

              {!claimed && (
                <>
                  <p className="sub">Add it to the Stampd app to use it. Show your code at the counter and {shop} takes it off your balance, a bit at a time.</p>
                  <div className="actions" style={{ marginTop: 22 }}>
                    <a className="btn" href={deepLink}><Smartphone />Open in Stampd</a>
                    <a className="btn line" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">App Store</a>
                    <a className="btn line" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Google Play</a>
                  </div>
                </>
              )}

              {!claimed && clean && (
                <div className="codebox">
                  <span className="tag" style={{ color: 'inherit', opacity: 0.75 }}>Your code</span>
                  <b>{pretty}</b>
                  <p>New to Stampd? Get the app, sign up, then open Rewards and tap "Have a gift card code?"</p>
                </div>
              )}

              {preview === 'missing' && (
                <p className="fine">We couldn't find a gift card for this link. Check the code in your message, or ask the business that sold it.</p>
              )}

              <p className="fine">{p ? p.business_name : 'The business that sold the card'} keeps the money and honours the balance. Stampd keeps the record. Questions about the card go to {p ? p.business_name : 'them'}.</p>
            </div>

            {p && (
              <div className="object">
                <div className="gcard">
                  <div className="ribbon">GIFT</div>
                  <div className="card-head">
                    <div className={`tile${p.logo_url ? '' : ' initials'}`}>
                      {p.logo_url ? <img alt="" src={p.logo_url} /> : p.business_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div><div className="card-name">{p.business_name}</div><div className="card-cat">Gift card</div></div>
                  </div>
                  <div className="amount">{money(p.amount_cents)}</div>
                  {who && <div className="who">{who}</div>}
                  {p.note && <div className="note">{p.note}</div>}
                  <div className="only"><span>{p.business_name.toUpperCase()} ONLY</span><span>STAMPD</span></div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
