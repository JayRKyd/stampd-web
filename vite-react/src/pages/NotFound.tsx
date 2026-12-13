import { Link } from 'react-router-dom'
import { SiteShell } from '@/components/site/SiteShell'

export default function NotFound() {
  return (
    <SiteShell>
      <main>
        <section className="lost">
          <div className="wrap">
            <h1 className="big" aria-label="No stamp here.">N<span className="hole" /> stamp here.</h1>
            <p className="lede" style={{ margin: 0 }}>That page doesn't exist, or it has moved. Your cards are safe in the app.</p>
            <Link className="btn" to="/">Back to the start</Link>
          </div>
        </section>
      </main>
    </SiteShell>
  )
}
