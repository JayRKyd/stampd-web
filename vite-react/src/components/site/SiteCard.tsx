import type { CSSProperties, ReactNode, Ref } from 'react'
import { Gift } from 'lucide-react'
import { getStampIcon } from '@/lib/stampIcons'
import type { Shop } from '@/lib/siteShops'

// The stamp card as the public site draws it: the business's logo and name,
// a slot for every stamp with the reward last, and how many are left.

export function Slots({ shop, filled, fresh }: { shop: Pick<Shop, 'n' | 'icon'>; filled: number; fresh?: boolean }) {
  const Icon = getStampIcon(shop.icon)
  return (
    <div className="slots" style={{ '--cols': shop.n > 5 ? 5 : shop.n } as CSSProperties}>
      {Array.from({ length: shop.n }).map((_, j) => {
        const gift = j === shop.n - 1
        const on = j < filled
        const cls = `slot${gift ? ' gift' : ''}${on ? ' on' : ''}${fresh && j === filled - 1 ? ' fresh' : ''}`
        // Each stamp sits a few degrees off, the way a real one lands. The key
        // changes when a slot fills so the press animation runs on that slot only.
        return (
          <div key={`${j}-${on ? 1 : 0}`} className={cls} style={{ '--tw': `${((j * 37) % 17) - 8}deg` } as CSSProperties}>
            {gift ? <Gift /> : <Icon stroke={2.2} />}
          </div>
        )
      })}
    </div>
  )
}

export function SiteCard({
  shop, filled, fresh, foot, style, cardRef, sub,
}: {
  shop: Shop
  filled: number
  fresh?: boolean
  foot: ReactNode
  style?: CSSProperties
  cardRef?: Ref<HTMLDivElement>
  sub?: string
}) {
  return (
    <div className="card" ref={cardRef} style={style}>
      <div className="card-head">
        <div className={`tile${shop.logo ? '' : ' initials'}`}>
          {shop.logo
            ? <img src={shop.logo} alt="" />
            : shop.name.split(/[\s/]+/).filter(Boolean).slice(0, 2).map(w => w[0]?.toUpperCase() ?? '').join('')}
        </div>
        <div>
          <div className="card-name">{shop.name}</div>
          <div className="card-cat">{sub ?? shop.cat}</div>
        </div>
      </div>
      <Slots shop={shop} filled={filled} fresh={fresh} />
      <div className="card-foot" aria-live="polite">
        <span>{foot}</span>
        <span>{filled} of {shop.n}</span>
      </div>
    </div>
  )
}
