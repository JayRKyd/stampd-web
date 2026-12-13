import { useEffect, useRef, useState } from 'react'
import { SiteShell } from '@/components/site/SiteShell'

// The reading layout for Privacy, Terms and Delete your account: a big title,
// the sections listed down the side, and the text at a comfortable width.
// It has to stand on its own for app store reviewers and for someone who
// lands here from a link in the app.
export function LegalLayout({
  title, lastUpdated, children,
}: {
  title: string
  lastUpdated: string
  children: React.ReactNode
}) {
  const prose = useRef<HTMLElement>(null)
  const [headings, setHeadings] = useState<string[]>([])

  // "On this page" is read off the headings, so a section added to a
  // document shows up here without anyone remembering to list it
  useEffect(() => {
    const found = Array.from(prose.current?.querySelectorAll('h2') ?? []).map(h => h.textContent ?? '')
    setHeadings(found)
    window.scrollTo(0, 0)
  }, [title])

  const jump = (i: number) => {
    const calm = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    prose.current?.querySelectorAll('h2')[i]?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <SiteShell>
      <main>
        <section className="doc-head">
          <div className="wrap">
            <h1 className="big">{title}</h1>
            <p>Last updated {lastUpdated}</p>
          </div>
        </section>
        <section className="doc">
          <div className="wrap">
            <nav className="toc" aria-label="On this page">
              <b>On this page</b>
              {headings.map((h, i) => <button key={h} type="button" onClick={() => jump(i)}>{h}</button>)}
            </nav>
            <article className="prose" ref={prose}>{children}</article>
          </div>
        </section>
      </main>
    </SiteShell>
  )
}

// `highlight` lifts the one section a reader must not miss into its own block,
// with a short label above the heading.
export function Section({ heading, highlight, children }: { heading: string; highlight?: string; children: React.ReactNode }) {
  if (highlight) {
    return (
      <div className="keypart">
        <small>{highlight}</small>
        <h2>{heading}</h2>
        {children}
      </div>
    )
  }
  return (
    <>
      <h2>{heading}</h2>
      {children}
    </>
  )
}

export function Bullets({ items }: { items: React.ReactNode[] }) {
  return <ul>{items.map((it, i) => <li key={i}>{it}</li>)}</ul>
}
