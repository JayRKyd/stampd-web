import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Apple, Play } from 'lucide-react'
import { APP_STORE_URL, PLAY_STORE_URL } from '@/lib/support'
import '@/styles/site.css'

// The frame every public page sits in: the top bar, the page, the footer.
// Styles live in styles/site.css, scoped under .mk.

export const SITE_EMAIL = 'support@stampdbahamas.com'

type Current = 'home' | 'businesses' | undefined

export function SiteShell({
  current, style, children,
}: {
  current?: Current
  /** Colour variables for pages that take a business's colour (the gift link) */
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div className="mk" style={style}>
      <header className="nav">
        <div className="wrap">
          <Link className="wordmark" to="/">Stampd</Link>
          <Link className="link push" to="/" aria-current={current === 'home' ? 'page' : undefined}>For customers</Link>
          <Link className="link" to="/merchants" aria-current={current === 'businesses' ? 'page' : undefined}>For businesses</Link>
          <a className="btn" href="/get">Get the app</a>
        </div>
      </header>

      {children}

      <footer className="foot">
        <div className="wrap">
          <Link className="wordmark" to="/">Stampd</Link>
          <Link className="push" to="/merchants">For businesses</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href={`mailto:${SITE_EMAIL}`}>Contact</a>
          <span>&copy; {new Date().getFullYear()} Stampd Bahamas &middot; Product of Rykno Tech Solutions</span>
        </div>
      </footer>
    </div>
  )
}

export function StoreButtons() {
  return (
    <div className="stores">
      <a className="store" href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
        <Apple />
        <span><small>Download on the</small><strong>App Store</strong></span>
      </a>
      <a className="store" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
        <Play />
        <span><small>Get it on</small><strong>Google Play</strong></span>
      </a>
    </div>
  )
}

/** The member pass with the sample PIN, as it looks in the app. */
export function Pass() {
  return (
    <div className="pass" role="img" aria-label="A Stampd member pass showing the PIN 421 867">
      <div className="pass-top"><span>Member pass</span><span className="pass-brand">STAMPD</span></div>
      <div className="pass-pin"><span>421</span><span>867</span></div>
      <div className="pass-foot"><span>TANIA ROLLE</span><span>Bahamas</span></div>
    </div>
  )
}
