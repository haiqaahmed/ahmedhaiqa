import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

const TABS = ['All', 'Approaches', 'Components', 'Flows', 'Companies'] as const
type Tab = (typeof TABS)[number]

const LOGOS: Record<string, string> = {
  Figma: 'media/search/figma.svg',
  Gmail: 'media/search/gmail.svg',
  Notion: 'media/search/notion.svg',
  Discord: 'media/search/discord.png',
  Linear: 'media/search/linear.svg',
  Shopify: 'media/search/shopify.svg',
  Airbnb: 'media/search/airbnb.svg',
  Dropbox: 'media/search/dropbox.svg',
  Apple: 'media/search/apple.svg',
}

const COMPANIES = [
  { name: 'Figma', logo: LOGOS.Figma },
  { name: 'Gmail', logo: LOGOS.Gmail },
  { name: 'Notion', logo: LOGOS.Notion },
  { name: 'Discord', logo: LOGOS.Discord },
  { name: 'Linear', logo: LOGOS.Linear },
  { name: 'Shopify', logo: LOGOS.Shopify },
  { name: 'Airbnb', logo: LOGOS.Airbnb },
  { name: 'Dropbox', logo: LOGOS.Dropbox },
]

const COMPONENTS = [
  { name: 'Issue label picker', company: 'Linear', keys: 'label tag filter' },
  { name: 'Group member manager', company: 'Google Admin', keys: 'remove one person members' },
  { name: 'Email recipient field', company: 'Gmail', keys: 'to chip email' },
  { name: 'Stay guest selector', company: 'Airbnb', keys: 'guests adults children' },
  { name: 'Profile picture editor', company: 'Discord', keys: 'avatar photo crop' },
  { name: 'Product catalog editor', company: 'Shopify', keys: 'products catalog' },
]

const APPROACHES = [
  { name: 'Searchable multi-select', count: 6, keys: 'select many rows', companies: ['Linear', 'Notion', 'Figma'] },
  { name: 'Checkbox list', count: 4, keys: 'select many', companies: ['Linear', 'Shopify', 'Airbnb'] },
  { name: 'Dual panel selector', count: 4, keys: 'keep chosen people in view', companies: ['Figma', 'Discord', 'Linear'] },
  { name: 'Chip input', count: 4, keys: 'invite someone', companies: ['Gmail', 'Discord', 'Linear'] },
  { name: 'Bulk actions', count: 4, keys: 'remove one person repeat one edit', companies: ['Gmail', 'Shopify', 'Airbnb'] },
  { name: 'Profile media', count: 1, keys: 'change a profile photo', companies: ['Discord'] },
]

const FLOWS = [
  { name: 'Invite to a file', company: 'Figma', steps: 4, keys: 'share invite' },
  { name: 'Change profile photo', company: 'Discord', steps: 5, keys: 'avatar photo' },
  { name: 'Change someone’s file access', company: 'Figma', steps: 3, keys: 'permission share' },
]
const OPENING = { companies: 9, components: 4, approaches: 6, flows: 3 }
const TYPED = 4

type Hit = { id: string; kind: Tab; name: string }
type Phase = 'loading' | 'ready' | 'error'

function hit(text: string, ...parts: string[]) {
  const q = text.trim().toLowerCase()
  return !q || parts.join(' ').toLowerCase().includes(q)
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

const TAB_ICON: Record<Tab, ReactNode> = {
  All: <Icon><path d="M3 4.5h10M3 8h10M3 11.5h7" /></Icon>,
  Approaches: <Icon><path d="M3 8h4l2-3 2 6 2-3h0" /><circle cx="3" cy="8" r="1.1" fill="currentColor" stroke="none" /><circle cx="13" cy="8" r="1.1" fill="currentColor" stroke="none" /></Icon>,
  Components: <Icon><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="9" y="2.5" width="4.5" height="4.5" rx="1" /><rect x="2.5" y="9" width="4.5" height="4.5" rx="1" /><rect x="9" y="9" width="4.5" height="4.5" rx="1" /></Icon>,
  Flows: <Icon><rect x="2.5" y="3" width="4" height="3.2" rx="0.8" /><rect x="9.5" y="9.8" width="4" height="3.2" rx="0.8" /><path d="M6.5 4.6h2.2a2 2 0 0 1 2 2v3.2" /></Icon>,
  Companies: <Icon><path d="M3 13.5V5.2L8 2.8l5 2.4v8.3" /><path d="M6.2 13.5V9h3.6v4.5" /></Icon>,
}

function SearchIcon({ size = 20, stroke = 2.25 }: { size?: number; stroke?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.34-4.34" />
    </svg>
  )
}

function CloseIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function Chevron() {
  return (
    <svg className="pond-sw-chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3.5 11 8 6 12.5" />
    </svg>
  )
}

function Marks({ names }: { names: string[] }) {
  return (
    <span className="pond-sw-marks">
      {names.slice(0, 3).map((name) => (
        LOGOS[name] ? <img key={name} src={LOGOS[name]} alt="" /> : null
      ))}
    </span>
  )
}

function SearchEmpty({ what = 'results', text, company, action, onAction }: { what?: string; text: string; company: string; action: string; onAction: () => void }) {
  return (
    <div className="pond-sw-empty" data-empty="">
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet="media/search/frog-waiting.svg" />
        <img src="media/search/frog-catches-fly.svg" alt="" width={732} height={720} draggable={false} />
      </picture>
      <p>
        No {what}
        {text ? <> for <span>“{text}”</span></> : null}
        {company ? ` in ${company}` : ''}
      </p>
      <button type="button" onClick={onAction}>{action}</button>
    </div>
  )
}

const DEMO_QUERY = 'remove one person'

export function SearchWindow() {
  const rootRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const takenOver = useRef(false)
  const demoing = useRef(false)
  const inView = useRef(false)
  const playing = useRef(false)
  const playGen = useRef(0)
  const [say, setSay] = useState('')
  const [demoOn, setDemoOn] = useState(false)
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<Tab>('All')
  const [company, setCompany] = useState('')
  const [active, setActive] = useState(-1)
  const [phase, setPhase] = useState<Phase>('ready')
  const [retry, setRetry] = useState(0)
  const [recovered, setRecovered] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const typing = query.trim().length > 0
  const browsing = tab === 'All' && !typing
  const failedQuery = query.trim().toLowerCase() === 'error' && !recovered

  const companies = COMPANIES.filter((item) => (!company || item.name === company) && hit(query, item.name))
  const components = COMPONENTS.filter((item) => (!company || item.company === company) && hit(query, item.name, item.company, item.keys))
  const approaches = APPROACHES.filter((item) => (!company || item.companies.includes(company)) && hit(query, item.name, item.keys, ...item.companies))
  const flows = FLOWS.filter((item) => (!company || item.company === company) && hit(query, item.name, item.company, item.keys))
  const shownCompanies = browsing ? companies.slice(0, OPENING.companies) : typing && tab === 'All' ? companies.slice(0, TYPED) : companies
  const shownComponents = browsing ? components.slice(0, OPENING.components) : typing && tab === 'All' ? components.slice(0, TYPED) : components
  const shownApproaches = browsing ? approaches.slice(0, OPENING.approaches) : typing && tab === 'All' ? approaches.slice(0, TYPED) : approaches
  const shownFlows = browsing ? flows.slice(0, OPENING.flows) : typing && tab === 'All' ? flows.slice(0, TYPED) : flows

  const show = (kind: Tab) => tab === 'All' || tab === kind
  const hits = useMemo(() => {
    const list: Hit[] = []
    if (show('Companies') && !(company && tab === 'All')) shownCompanies.forEach((item) => list.push({ id: `co-${item.name}`, kind: 'Companies', name: item.name }))
    if (show('Components')) shownComponents.forEach((item) => list.push({ id: `cm-${item.name}`, kind: 'Components', name: item.name }))
    if (show('Approaches')) shownApproaches.forEach((item) => list.push({ id: `ap-${item.name}`, kind: 'Approaches', name: item.name }))
    if (show('Flows')) shownFlows.forEach((item) => list.push({ id: `fl-${item.name}`, kind: 'Flows', name: item.name }))
    return list
  }, [tab, company, shownCompanies, shownComponents, shownApproaches, shownFlows])

  const total = hits.length
  const allTotal = companies.length + components.length + approaches.length + flows.length
  const kindCount = (kind: Tab) => {
    if (kind === 'Companies') return companies.length
    if (kind === 'Components') return components.length
    if (kind === 'Approaches') return approaches.length
    if (kind === 'Flows') return flows.length
    return allTotal
  }
  const current = active >= 0 ? hits[Math.min(active, Math.max(total - 1, 0))] : typing ? hits[0] : undefined

  useEffect(() => {
    setActive(typing ? 0 : -1)
  }, [query, tab, company, typing])

  useEffect(() => {
    if (!current) return
    const body = bodyRef.current
    const hit = body?.querySelector<HTMLElement>(`[data-hit="${current.id}"]`)
    if (!body || !hit) return
    const bodyBox = body.getBoundingClientRect()
    const hitBox = hit.getBoundingClientRect()
    if (hitBox.top < bodyBox.top) body.scrollTop -= bodyBox.top - hitBox.top
    else if (hitBox.bottom > bodyBox.bottom) body.scrollTop += hitBox.bottom - bodyBox.bottom
  }, [current])

  useEffect(() => {
    setRecovered(false)
  }, [query])

  useEffect(() => {
    if (!query && !company && retry === 0 && !failedQuery) {
      setPhase('ready')
      return
    }
    if (demoing.current) {
      setPhase(failedQuery ? 'error' : 'ready')
      return
    }
    setPhase('loading')
    const timer = window.setTimeout(() => setPhase(failedQuery ? 'error' : 'ready'), 720)
    return () => window.clearTimeout(timer)
  }, [query, company, failedQuery, retry])

  const reset = () => {
    setQuery('')
    setTab('All')
    setCompany('')
    setActive(-1)
    inputRef.current?.focus({ preventScroll: true })
  }
  const close = () => {
    setQuery('')
    setTab('All')
    setCompany('')
    setActive(-1)
    setPhase('ready')
    inputRef.current?.focus({ preventScroll: true })
  }

  const pickCompany = (name: string) => {
    setCompany(name)
    setQuery('')
    setTab('All')
    inputRef.current?.focus({ preventScroll: true })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!total) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((n) => {
        const from = n < 0 ? (step > 0 ? -1 : 0) : n
        return (from + step + total) % total
      })
    }
    if (event.key === 'Enter' && current?.kind === 'Companies') {
      event.preventDefault()
      pickCompany(current.name)
    }
  }

  const on = (id: string) => current?.id === id

  const hideCursor = () => {
    const cursor = cursorRef.current
    if (!cursor) return
    cursor.hidden = true
    cursor.classList.remove('pond-cm-cursor--down')
  }
  const showCaption = (text: string, busy: boolean) => {
    if (busy && takenOver.current) return
    setSay(busy ? text : '')
  }
  const takeOver = () => {
    if (takenOver.current) return
    takenOver.current = true
    demoing.current = false
    playing.current = false
    playGen.current += 1
    setDemoOn(false)
    hideCursor()
    setSay('')
  }

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const pointFor = (el: Element) => {
      const rootBox = root.getBoundingClientRect()
      const box = el.getBoundingClientRect()
      const scaleX = rootBox.width / root.offsetWidth || 1
      const scaleY = rootBox.height / root.offsetHeight || 1
      return {
        x: (box.left + box.width / 2 - rootBox.left) / scaleX - 3,
        y: (box.top + box.height / 2 - rootBox.top) / scaleY - 2,
      }
    }
    const placeCursor = (x: number, y: number, down = false) => {
      const cursor = cursorRef.current
      if (!cursor || takenOver.current) return
      cursor.hidden = false
      cursor.style.transform = `translate(${x}px, ${y}px)`
      cursor.classList.toggle('pond-cm-cursor--down', down)
      const sayWidth = root.offsetWidth < 520 ? 180 : 280
      const roomRight = root.offsetWidth - (x + 34)
      const roomLeft = x - 10
      cursor.classList.toggle('pond-cur-say--left', roomRight < sayWidth && roomLeft >= roomRight)
      cursor.classList.toggle('pond-cur-say--up', y > root.offsetHeight - 120)
    }
    const sleep = (ms: number, gen: number) =>
      new Promise<void>((resolve, reject) => {
        window.setTimeout(() => {
          if (playGen.current !== gen || takenOver.current) reject(new Error('stopped'))
          else resolve()
        }, ms)
      })
    const nextFrame = () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))
    const clickDemo = async (target: string, gen: number, say: string, wait = 1800) => {
      if (playGen.current !== gen || takenOver.current) return false
      if (!inView.current) return false
      await nextFrame()
      if (playGen.current !== gen || takenOver.current) return false
      const el = root.querySelector<HTMLElement>(`[data-demo="${target}"]`)
      if (!el) return false
      showCaption(say, true)
      const point = pointFor(el)
      placeCursor(point.x, point.y)
      await sleep(900, gen)
      const fresh = root.querySelector<HTMLElement>(`[data-demo="${target}"]`)
      if (!fresh) return false
      const press = pointFor(fresh)
      placeCursor(press.x, press.y, true)
      await sleep(180, gen)
      fresh.click()
      await nextFrame()
      if (playGen.current !== gen || takenOver.current) return false
      placeCursor(press.x, press.y)
      await sleep(wait, gen)
      return true
    }

    const play = async (gen: number) => {
      demoing.current = true
      setDemoOn(true)
      placeCursor(52, 228)
      try {
        while (playGen.current === gen && !takenOver.current) {
          if (!inView.current) {
            hideCursor()
            await sleep(240, gen)
            continue
          }
          setQuery('')
          setTab('All')
          setCompany('')
          setActive(-1)
          setPhase('ready')
          await nextFrame()
          await sleep(40, gen)
          placeCursor(52, 228)
          showCaption("I'm looking through approaches, components, flows and companies in one window.", true)
          await sleep(2800, gen)
          showCaption("I'm typing “remove one person” instead of a component name.", true)
          const field = root.querySelector<HTMLElement>('[data-demo="field"]')
          if (field) {
            const point = pointFor(field)
            placeCursor(point.x, point.y)
          }
          for (let i = 1; i <= DEMO_QUERY.length; i++) {
            setQuery(DEMO_QUERY.slice(0, i))
            await sleep(95, gen)
          }
          await sleep(2800, gen)
          if (!(await clickDemo('tab-Approaches', gen, "I'm opening Approaches to see the patterns behind those matches.", 2600))) continue
          if (!(await clickDemo('tab-All', gen, "I'm going back to All, so I can change direction without starting over.", 2400))) continue
          if (!(await clickDemo('clear', gen, "I'm clearing the search.", 2200))) continue
          await sleep(1600, gen)
        }
      } catch {
        /* User took over, or the demo was stopped. */
      } finally {
        if (playGen.current === gen || takenOver.current) {
          playing.current = false
          demoing.current = false
          setDemoOn(false)
          hideCursor()
          if (takenOver.current) setSay('')
        }
      }
    }

    const start = () => {
      if (takenOver.current || playing.current) return
      playing.current = true
      const gen = playGen.current + 1
      playGen.current = gen
      void play(gen)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView.current = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.2)
        if (inView.current) start()
      },
      { threshold: [0.2, 0.45] },
    )
    observer.observe(root)
    return () => {
      observer.disconnect()
      playing.current = false
      playGen.current += 1
      demoing.current = false
    }
  }, [])

  const kindEmpty = phase === 'ready' && tab !== 'All' && total === 0 && allTotal > 0
  const none = phase === 'ready' && allTotal === 0

  return (
    <div
      className={`pond-sw-demo${demoOn ? ' pond-sw-demo--on' : ''}`}
      ref={rootRef}
      onPointerDown={takeOver}
      onKeyDown={takeOver}
    >
      <div className="pond-sw-shell">
        <div
          className="pond-sw"
          role="dialog"
          aria-label="Search the library"
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              close()
            }
          }}
        >
          <div className="pond-sw-top">
            <label className="pond-sw-field" data-demo="field">
              <SearchIcon size={20} stroke={2} />
              {company ? (
                <span className="pond-sw-chip">
                  {LOGOS[company] ? <img src={LOGOS[company]} alt="" /> : null}
                  <span>{company}</span>
                  <button type="button" aria-label={`Remove ${company}`} onClick={() => setCompany('')}>
                    <CloseIcon size={14} />
                  </button>
                </span>
              ) : null}
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder={company ? `Search in ${company}` : 'Try “remove one person”'}
                aria-label={company ? `Search in ${company}` : 'Search components, flows, approaches and companies'}
                aria-activedescendant={current ? current.id : undefined}
                autoComplete="off"
                spellCheck={false}
              />
              {query ? (
                <button type="button" className={`pond-sw-clear${company ? ' pond-sw-clear--chip' : ''}`} data-demo="clear" aria-label="Clear search" onClick={() => { setQuery(''); if (!demoing.current) inputRef.current?.focus({ preventScroll: true }) }}>
                  Clear
                </button>
              ) : null}
            </label>
            <button type="button" className="pond-sw-x" data-demo="close" aria-label="Close search" title="Close (Esc)" onClick={close}>
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="pond-sw-tabs" role="tablist" aria-label="Kinds of result">
            {TABS.map((item) => (
              <button key={item} type="button" role="tab" data-demo={`tab-${item}`} aria-selected={tab === item} onClick={() => setTab(item)}>
                {TAB_ICON[item]}
                <span>
                  {item}
                  {typing && item !== 'All' && phase === 'ready' ? <span className="pond-sw-count"> {kindCount(item)}</span> : null}
                </span>
              </button>
            ))}
          </div>

          <div className={`pond-sw-body${typing ? ' pond-sw-body--typed' : ''}${phase === 'loading' ? ' pond-sw-body--wait' : ''}`} ref={bodyRef} aria-busy={phase === 'loading'}>
            {phase === 'error' ? (
              <div className="pond-sw-notice">
                <p>Search didn’t load.</p>
                <button type="button" onClick={() => { setRecovered(true); setRetry((n) => n + 1); inputRef.current?.focus({ preventScroll: true }) }}>Try again</button>
              </div>
            ) : phase === 'loading' ? (
              <p className="pond-sw-loading">Loading…</p>
            ) : none ? (
              <SearchEmpty text={query} company={company} action="Clear search" onAction={reset} />
            ) : kindEmpty ? (
              <SearchEmpty what={tab.toLowerCase()} text={query} company={company} action="Show all results" onAction={() => setTab('All')} />
            ) : (
              <>
                {show('Companies') && shownCompanies.length && !(company && tab === 'All') ? (
                  <section>
                    {tab === 'All' ? <header><h3>Companies</h3><button type="button" onClick={() => setTab('Companies')}>See all</button></header> : null}
                    {typing || tab === 'Companies' ? (
                      <ul className="pond-sw-rows">
                        {shownCompanies.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`co-${item.name}`} data-hit={`co-${item.name}`} className={on(`co-${item.name}`) ? 'pond-sw-on' : undefined} onClick={() => pickCompany(item.name)} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `co-${item.name}`))}>
                              <img src={item.logo} alt="" />
                              <span><b>{item.name}</b><small>Company</small></span>
                              {on(`co-${item.name}`) ? <Chevron /> : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="pond-sw-logos">
                        {shownCompanies.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`co-${item.name}`} data-hit={`co-${item.name}`} className={on(`co-${item.name}`) ? 'pond-sw-on' : undefined} onClick={() => pickCompany(item.name)} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `co-${item.name}`))}>
                              <img src={item.logo} alt="" />
                              <span>{item.name}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ) : null}

                {show('Components') && shownComponents.length ? (
                  <section>
                    {tab === 'All' ? <header><h3>Components</h3><button type="button" onClick={() => setTab('Components')}>See all →</button></header> : null}
                    {typing ? (
                      <ul className="pond-sw-rows">
                        {shownComponents.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`cm-${item.name}`} data-hit={`cm-${item.name}`} className={on(`cm-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `cm-${item.name}`))}>
                              <i />
                              <span><b>{item.name}</b><small>{item.company}</small></span>
                              {on(`cm-${item.name}`) ? <Chevron /> : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className={`pond-sw-cards${browsing ? ' pond-sw-cards--peek' : ''}`}>
                        {shownComponents.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`cm-${item.name}`} data-hit={`cm-${item.name}`} className={on(`cm-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `cm-${item.name}`))}>
                              <i />
                              <b>{item.name}</b>
                              <small>{item.company}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ) : null}

                {show('Approaches') && shownApproaches.length ? (
                  <section>
                    {tab === 'All' ? <header><h3>Approaches</h3><button type="button" onClick={() => setTab('Approaches')}>See all</button></header> : null}
                    {typing ? (
                      <ul className="pond-sw-rows">
                        {shownApproaches.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`ap-${item.name}`} data-hit={`ap-${item.name}`} className={on(`ap-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `ap-${item.name}`))}>
                              <i className="pond-sw-split">{TAB_ICON.Approaches}</i>
                              <span><b>{item.name}</b><small>{item.count} {item.count === 1 ? 'example' : 'examples'}</small></span>
                              {on(`ap-${item.name}`) ? <Chevron /> : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="pond-sw-apps">
                        {shownApproaches.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`ap-${item.name}`} data-hit={`ap-${item.name}`} className={on(`ap-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `ap-${item.name}`))}>
                              <span>{item.name}</span>
                              <Marks names={item.companies} />
                              <em>{item.count}</em>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ) : null}

                {show('Flows') && shownFlows.length ? (
                  <section>
                    {tab === 'All' ? <header><h3>Flows</h3><button type="button" onClick={() => setTab('Flows')}>See all →</button></header> : null}
                    {typing ? (
                      <ul className="pond-sw-rows">
                        {shownFlows.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`fl-${item.name}`} data-hit={`fl-${item.name}`} className={on(`fl-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `fl-${item.name}`))}>
                              <img src="media/flows/step-1.png" alt="" />
                              <span><b>{item.name}</b><small>{item.company}, {item.steps} steps</small></span>
                              {on(`fl-${item.name}`) ? <Chevron /> : null}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <ul className="pond-sw-cards pond-sw-flows">
                        {shownFlows.map((item) => (
                          <li key={item.name}>
                            <button type="button" id={`fl-${item.name}`} data-hit={`fl-${item.name}`} className={on(`fl-${item.name}`) ? 'pond-sw-on' : undefined} onMouseEnter={() => setActive(hits.findIndex((hitItem) => hitItem.id === `fl-${item.name}`))}>
                              <img src="media/flows/step-1.png" alt="" />
                              <b>{item.name}</b>
                              <small>{item.company}</small>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                ) : null}
              </>
            )}
          </div>

          {typing && phase === 'ready' && total > 0 ? (
            <div className="pond-sw-all">
              <SearchIcon size={18} stroke={2} />
              <span>View all results for “{query}”{company ? ` in ${company}` : ''}</span>
            </div>
          ) : null}
        </div>
      </div>
      <div className="pond-cm-cursor" ref={cursorRef} hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4.2 2.4 19.6 12.1l-6.4 1.5 3.4 7.3-2.7 1.2-3.4-7.3-4.7 4.6z" fill="#171a18" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        {say ? (
          <span className="pond-cur-say" aria-live="polite">
            <span key={say}>{say}</span>
          </span>
        ) : null}
      </div>
    </div>
  )
}
