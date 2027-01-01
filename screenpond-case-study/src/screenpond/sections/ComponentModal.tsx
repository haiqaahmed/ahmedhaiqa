import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

const TABS = ['Overview', 'How it works', 'Guidance', 'External links'] as const
type Tab = (typeof TABS)[number]
const ROWS = [
  { label: 'Adults', note: 'Ages 13 or above', min: 1, max: 16 },
  { label: 'Children', note: 'Ages 2–12', min: 0, max: 15 },
  { label: 'Infants', note: 'Under 2', min: 0, max: 5 },
  { label: 'Pets', note: 'Bringing a service animal?', min: 0, max: 5 },
] as const
type Guest = (typeof ROWS)[number]['label']
type Counts = Record<Guest, number>
const GUEST_COUNTS: Record<string, Counts> = {
  Default: { Adults: 1, Children: 0, Infants: 0, Pets: 0 },
  Selected: { Adults: 2, Children: 1, Infants: 1, Pets: 1 },
  Minimum: { Adults: 1, Children: 0, Infants: 0, Pets: 0 },
  Maximum: { Adults: 14, Children: 2, Infants: 5, Pets: 5 },
  Disabled: { Adults: 2, Children: 0, Infants: 0, Pets: 0 },
}
const START = GUEST_COUNTS.Default
const SUMMARY = [
  'A guest selector sets who is coming before a stay search. It opens from the search field and keeps adults, children, infants, and pets in one compact popover, so the party can be changed without leaving the search.',
  'Use it to set a small count for each guest type. Adults and children count toward the stay’s maximum. Infants do not. Pets are counted separately, and the pets row notes when someone is bringing a service animal.',
  'Show the running total while people edit, and keep that same total on the search bar after the popover closes. If a count is already at its minimum or maximum, show that plus or minus as inactive.',
]
const WHEN =
  'A guest selector fits when each choice is a small whole number, not a name picked from a long list. People adjust several related counts in one sitting, and the running total should stay visible while they edit. The counts change the search results or the price of the stay.'
const ANATOMY = [
  { name: 'Title', description: '“Who’s coming?” names the decision. People are setting the party, not the dates or the price.' },
  { name: 'Guest row', description: 'Each row is one guest type: a label, a short age or policy note, and its own stepper.' },
  { name: 'Stepper', description: 'Minus, the current count, and plus. Minus stops at that row’s minimum. Plus stops at its maximum.' },
  { name: 'Running total', description: 'Adults and children add up as guests. Infants and pets are named beside that total so they are not mistaken for extra guests.' },
  { name: 'House rule', description: 'Under the rows, the stay states its cap and the exceptions: infants are not included, and more than two pets need a note to the host.' },
]
const INTERACTION =
  'Plus adds one of that guest type, up to its maximum. Minus removes one, and it stops at that row’s minimum. Adults cannot drop below 1, because a stay needs a guest, and infants do not count toward the 16-guest maximum. The total under the title updates as soon as a count changes. Closing the popover keeps the counts on the search bar.'
const STATES = [
  { name: 'Default', description: 'The popover opens with 1 adult and every other row at 0. Decrease is unavailable on Adults, because a search needs a guest.' },
  { name: 'Selected', description: 'Someone has changed the party. This sample shows 2 adults, 1 child, 1 infant, and 1 pet, and the total reads “3 guests, 1 infant, 1 pet”.' },
  { name: 'Minimum', description: 'Every row sits on its floor. Adults stays at 1. Children, infants, and pets sit at 0, so their decrease controls are unavailable.' },
  { name: 'Maximum', description: 'Adults and children together reach the 16-guest cap, 14 and 2 in this sample. Infants and pets are at 5. Increase is unavailable on every row.' },
  { name: 'Disabled', description: 'The party can be read but not changed, for example once the search is locked. The counts stay on screen and the steppers do not respond.' },
]
const VARIATIONS = [
  { name: 'Adults', description: 'Ages 13 or above. Minimum 1, maximum 16. Counts toward the stay’s guest cap.' },
  { name: 'Children', description: 'Ages 2–12. Starts at 0. Counts toward the same 16-guest cap as adults.' },
  { name: 'Infants', description: 'Under 2. Starts at 0 and stops at 5. Shown in the total, and left out of the 16-guest cap.' },
  { name: 'Pets', description: 'Starts at 0 and stops at 5. The note asks about a service animal. Pets are counted apart from guests.' },
]
const PRACTICES =
  'Keep plus and minus beside the number they change, and give adults a minimum of 1 when a search requires a guest. Say which counts are excluded from the maximum, such as infants, and put the house rule under the steppers rather than on a separate screen. Show the same total on the closed search field.'
const AVOID =
  'Do not use a guest selector when people are picking named people, channels, or files, or when the value is free text or a date. If one count is enough, a stepper would only add empty rows.'
const ACCESS = [
  {
    name: 'Name each stepper with the row it changes',
    description:
      'Use a short, unique name for every plus and minus, such as “Increase Adults” and “Decrease Infants”. The age note supports the row. It does not replace the button name. If the same control appears on the closed search bar, keep the name consistent.',
    wcag: 'WCAG 2.1: 1.3.1 Info and Relationships, 2.4.6 Headings and Labels, 4.1.2 Name, Role, Value',
  },
  {
    name: 'Announce the new count after each change',
    description: 'When plus or minus is pressed, announce the updated count for that row, such as “Adults, 2”.',
    wcag: 'WCAG 2.1: 4.1.3 Status Messages',
  },
  {
    name: 'Keep keyboard focus on the control that was pressed',
    description: 'Focus stays on the plus or minus that was activated. It does not jump to the title or the next row, and the focus indicator stays visible.',
    wcag: 'WCAG 2.1: 2.4.3 Focus Order, 2.4.7 Focus Visible',
  },
  {
    name: 'Show unavailable controls as inactive',
    description:
      'When a count is at its minimum or maximum, give that plus or minus a visible disabled state. The row name still has to stand on its own. The age note does not explain the disabled control.',
    wcag: 'WCAG 2.1: 1.4.3 Contrast (Minimum), 4.1.2 Name, Role, Value',
  },
]
const CONTENT = [
  {
    name: 'Row labels',
    description: 'Use one- or two-word names for each guest type. Put the age range or policy in the note under the label, not in the label itself.',
    do: 'Adults, Children, Infants, Pets',
    dont: 'Number of adults ages 13 or above',
  },
  {
    name: 'Age notes',
    description: 'Keep the note under a row to a few words. It says who the row is for. It does not repeat the count or give instructions.',
    do: 'Ages 2–12',
    dont: 'Please enter how many children between 2 and 12 are traveling',
  },
  {
    name: 'Totals',
    description: 'Adults and children are guests. Name infants and pets separately when they are not part of that cap.',
    do: '3 guests, 1 infant, 1 pet',
    dont: '5 guests',
  },
  {
    name: 'House rule',
    description: 'Put the stay’s limit under the steppers in one sentence, and say what the maximum leaves out.',
    do: 'This place has a maximum of 16 guests, not including infants.',
    dont: 'Occupancy and pet rules may vary. Please review before booking.',
  },
]
const LINKS = [
  {
    kind: 'Article',
    name: 'Design guidelines for input steppers',
    description: 'Use a stepper when the number stays close to a default. Skip it when people need a large jump.',
    url: 'https://www.nngroup.com/articles/input-steppers/',
    visit: 'Visit NN/g',
  },
  {
    kind: 'Article',
    name: 'Numeric stepper guidelines',
    description: 'Keep steppers for small ranges. A long span of values belongs in a different control.',
    url: 'https://balsamiq.com/learn/steppers/',
    visit: 'Visit Balsamiq',
  },
  {
    kind: 'Case study',
    name: 'Booking.com exposed the plus and minus',
    description: 'Booking tested guest counts as steppers instead of a menu inside a menu, then shipped the steppers.',
    url: 'https://goodui.org/leaks/booking-tested-and-exposed-incremental-ui-controls/',
    visit: 'Read the case study',
  },
  {
    kind: 'Library',
    name: 'React Aria Number Field',
    description: 'An open source stepper with a minimum, a maximum, and a step.',
    url: 'https://react-spectrum.adobe.com/react-aria/NumberField.html',
    visit: 'View library',
  },
  {
    kind: 'Library',
    name: 'rc-input-number',
    description: 'An MIT React number input with plus and minus, limits, and keyboard stepping.',
    url: 'https://github.com/react-component/input-number',
    visit: 'View library',
  },
] as const
const CODE = `import { useState } from 'react'
const rows = ["Adults", "Children", "Infants", "Pets"]

const notes = {
 "Adults": "Ages 13 or above",
 "Children": "Ages 2–12",
 "Infants": "Under 2",
 "Pets": "Bringing a service animal?",
}

export function StayGuestSelector() {
  const [counts, setCounts] = useState(() => Object.fromEntries(rows.map((row) => [row, 0])))
  function change(row, delta) {
    setCounts((current) => ({ ...current, [row]: Math.max(0, current[row] + delta) }))
  }
  return (
    <div>
      {rows.map((row) => (
        <div key={row}>
          <span>{row}</span>
          <button type="button" aria-label={\`Decrease \${row}\`} onClick={() => change(row, -1)} disabled={counts[row] === 0}>
            –
          </button>
          <span>{counts[row]}</span>
          <button type="button" aria-label={\`Increase \${row}\`} onClick={() => change(row, 1)}>
            +
          </button>
        </div>
      ))}
    </div>
  )
}
`
const LOGOS = {
  Linear: 'M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z',
  Gmail: 'M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z',
  Dropbox: 'M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z',
  Slack: 'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z',
  Notion: 'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z',
} as const
type LogoName = keyof typeof LOGOS
const BOARDS: { name: string; count: number; logos: LogoName[] }[] = [
  { name: 'Bulk upload redesign', count: 10, logos: ['Linear', 'Gmail', 'Dropbox'] },
  { name: 'Permissions redesign', count: 6, logos: ['Linear', 'Slack', 'Notion'] },
  { name: 'Better empty states', count: 3, logos: ['Linear'] },
  { name: 'AI onboarding', count: 5, logos: ['Linear', 'Notion'] },
]

const DEMO_OPEN = "I'm opening the guest selector to set who's coming."
const DEMO_STEPS: { target: string; wait?: number; say: string }[] = [
  { target: 'reset', wait: 1800, say: "I'm starting over from one adult, so the party is back to the beginning." },
  { target: 'inc-Adults', wait: 1600, say: "I'm adding another adult. The guest total goes up as I tap." },
  { target: 'inc-Adults', wait: 1600, say: "I'm adding one more adult. Now there are three of us." },
  { target: 'inc-Children', wait: 1800, say: "I'm adding a child. Children count toward the stay's guest limit." },
  { target: 'inc-Infants', wait: 1800, say: "I'm adding an infant. Infants sit beside the guest total, not inside it." },
  { target: 'inc-Pets', wait: 2000, say: "I'm adding a pet. Pets stay separate from the guest count." },
  { target: 'tab-How it works', wait: 2200, say: "I'm opening How it works to see how this selector is put together." },
  { target: 'state-Selected', wait: 2400, say: "I'm trying a fuller party, with adults, a child, an infant, and a pet." },
  { target: 'copy', wait: 2800, say: "I'm copying the code so I can take this pattern with me." },
  { target: 'save', wait: 1800, say: "I'm opening Save to put this example on a board." },
  { target: 'board-Bulk upload redesign', wait: 2000, say: "I'm saving it to Bulk upload redesign." },
  { target: 'save', wait: 1800, say: "I'm closing the board list. This example is saved." },
  { target: 'tab-Overview', wait: 2200, say: "I'm going back to Overview to read why this works." },
  { target: 'panel', wait: 2400, say: "I'm hiding the notes so I can look at the selector on its own." },
  { target: 'panel', wait: 2200, say: "I'm bringing the notes back." },
]

function guestTotal(counts: Counts) {
  const people = counts.Adults + counts.Children
  const parts = [`${people} guest${people === 1 ? '' : 's'}`]
  if (counts.Infants) parts.push(`${counts.Infants} infant${counts.Infants === 1 ? '' : 's'}`)
  if (counts.Pets) parts.push(`${counts.Pets} pet${counts.Pets === 1 ? '' : 's'}`)
  return parts.join(', ')
}

function PanelMark({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M15 4v16" />
      {open ? <path d="m10 9 3 3-3 3" /> : <path d="m13 9-3 3 3 3" />}
    </svg>
  )
}

function CloseMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function CopyMark({ done }: { done: boolean }) {
  return done ? (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function SaveRibbon({ boards }: { boards: number }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill={boards > 0 ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M6 3L6 21L12 16.5L18 21L18 3Z" />
    </svg>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pond-cm-sec">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

export function ComponentModal() {
  const titleId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const takenOver = useRef(false)
  const demoing = useRef(false)
  const inView = useRef(false)
  const playing = useRef(false)
  const playGen = useRef(0)
  const [say, setSay] = useState('')
  const [tab, setTab] = useState<Tab>('Overview')
  const [counts, setCounts] = useState<Counts>(START)
  const [previewState, setPreviewState] = useState('Default')
  const [highlight, setHighlight] = useState<string | null>('Adults')
  const [docsOpen, setDocsOpen] = useState(true)
  const [docsScrolled, setDocsScrolled] = useState(false)
  const [saved, setSaved] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [boardQuery, setBoardQuery] = useState('')
  const [boards, setBoards] = useState(BOARDS)
  const [picked, setPicked] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [live, setLive] = useState('')
  const [demoOn, setDemoOn] = useState(false)
  const [mark, setMark] = useState<{ left: number; width: number } | null>(null)
  const [slide, setSlide] = useState(false)
  const copyTimer = useRef(0)
  const locked = previewState === 'Disabled'
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])
  const announce = (message: string) => {
    if (!demoing.current) setLive(message)
  }
  const setCount = (label: Guest, next: number) => {
    const row = ROWS.find((item) => item.label === label)!
    const capped = Math.min(row.max, Math.max(row.min, next))
    setCounts((current) => ({ ...current, [label]: capped }))
    announce(`${label}, ${capped}`)
  }
  const applyState = (name: string) => {
    const next = GUEST_COUNTS[name]
    if (!next) return
    setPreviewState(name)
    setCounts(next)
    announce(STATES.find((item) => item.name === name)?.description || name)
  }
  const copyCode = async () => {
    window.clearTimeout(copyTimer.current)
    if (copied) {
      setCopied(false)
      window.requestAnimationFrame(() => setCopied(true))
    } else {
      setCopied(true)
    }
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800)
    if (demoing.current) return
    try {
      await navigator.clipboard.writeText(CODE)
    } catch {
      const area = document.createElement('textarea')
      area.value = CODE
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.left = '-9999px'
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
  }
  const reset = () => {
    setCounts(START)
    setPreviewState('Default')
    setHighlight('Adults')
    setTab('Overview')
    setDocsOpen(true)
    setSaved(false)
    setSaveOpen(false)
    setBoardQuery('')
    setBoards(BOARDS)
    setPicked([])
    setCopied(false)
    setMoreOpen(false)
    announce('Reset to 1 guest')
  }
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

  useLayoutEffect(() => {
    const list = tabsRef.current
    if (!list || !docsOpen) return undefined
    const active = list.querySelector<HTMLElement>('[aria-selected="true"]')
    if (!active) return undefined
    const place = () => {
      const listBox = list.getBoundingClientRect()
      const box = active.getBoundingClientRect()
      const scale = listBox.width / list.offsetWidth || 1
      setMark({ left: (box.left - listBox.left) / scale + list.scrollLeft, width: box.width / scale })
    }
    place()
    const frame = window.requestAnimationFrame(() => setSlide(true))
    const observer = new ResizeObserver(place)
    observer.observe(list)
    return () => {
      window.cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [tab, docsOpen])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const pointFor = (el: Element) => {
      const fit = root.parentElement
      const fitBox = (fit ?? root).getBoundingClientRect()
      const box = el.getBoundingClientRect()
      return {
        x: box.left + box.width / 2 - fitBox.left - 3,
        y: box.top + box.height / 2 - fitBox.top - 2,
      }
    }
    const placeCursor = (x: number, y: number, down = false) => {
      const cursor = cursorRef.current
      if (!cursor || takenOver.current) return
      cursor.hidden = false
      cursor.style.transform = `translate(${x}px, ${y}px)`
      cursor.classList.toggle('pond-cm-cursor--down', down)
      const fit = root.parentElement
      const visibleW = fit?.clientWidth ?? root.offsetWidth
      const visibleH = fit?.clientHeight ?? root.offsetHeight
      const sayWidth = visibleW < 520 ? 180 : 280
      const roomRight = visibleW - (x + 34)
      const roomLeft = x - 10
      cursor.classList.toggle('pond-cur-say--left', roomRight < sayWidth && roomLeft >= roomRight)
      cursor.classList.toggle('pond-cur-say--up', y > visibleH - 120)
    }
    const sleep = (ms: number, gen: number) =>
      new Promise<void>((resolve, reject) => {
        window.setTimeout(() => {
          if (playGen.current !== gen || takenOver.current) reject(new Error('stopped'))
          else resolve()
        }, ms)
      })
    const nextFrame = () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

    const play = async (gen: number) => {
      demoing.current = true
      setDemoOn(true)
      placeCursor(36, 48)
      try {
        while (playGen.current === gen && !takenOver.current) {
          if (!inView.current) {
            hideCursor()
            await sleep(240, gen)
            continue
          }
          showCaption(DEMO_OPEN, true)
          await sleep(2400, gen)
          for (const step of DEMO_STEPS) {
            if (playGen.current !== gen || takenOver.current) return
            if (!inView.current) break
            await nextFrame()
            if (playGen.current !== gen || takenOver.current) return
            const target = root.querySelector<HTMLElement>(`[data-demo="${step.target}"]`)
            if (!target) continue
            showCaption(step.say, true)
            const point = pointFor(target)
            placeCursor(point.x, point.y)
            await sleep(900, gen)
            const fresh = root.querySelector<HTMLElement>(`[data-demo="${step.target}"]`)
            if (!fresh || (fresh instanceof HTMLButtonElement && fresh.disabled)) continue
            const press = pointFor(fresh)
            placeCursor(press.x, press.y, true)
            await sleep(180, gen)
            fresh.click()
            await nextFrame()
            if (playGen.current !== gen || takenOver.current) return
            placeCursor(press.x, press.y)
            await sleep(step.wait ?? 1600, gen)
          }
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
        inView.current = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.35)
        if (inView.current) start()
      },
      { threshold: [0.35, 0.6] },
    )
    observer.observe(root)
    return () => {
      observer.disconnect()
      playing.current = false
      playGen.current += 1
      demoing.current = false
    }
  }, [])

  const articles = LINKS.filter((item) => item.kind === 'Article')
  const studies = LINKS.filter((item) => item.kind === 'Case study')
  const libraries = LINKS.filter((item) => item.kind === 'Library')
  const activeState = STATES.find((item) => item.name === previewState)
  const activeVariation = VARIATIONS.find((item) => item.name === highlight)

  return (
    <div className="pond-cm-fit">
      <div
        className={`pond-cm${demoOn ? ' pond-cm--demo' : ''}`}
        ref={rootRef}
        onPointerDown={takeOver}
        onKeyDown={takeOver}
        onWheel={takeOver}
      >
      <div className="pond-cm-back" aria-hidden="true">
        <span>Inbox email selection</span>
        <span>Group member manager</span>
        <span>Email recipient field</span>
      </div>
      <div className={`pond-cm-win${docsOpen ? '' : ' pond-cm-win--solo'}`} role="region" aria-labelledby={docsOpen ? titleId : undefined} aria-label={docsOpen ? undefined : 'Stay guest selector'}>
        <div className="pond-cm-chrome">
          <button type="button" data-demo="panel" aria-expanded={docsOpen} aria-label={docsOpen ? 'Hide panel' : 'Show panel'} onClick={() => setDocsOpen((open) => !open)}>
            <PanelMark open={docsOpen} />
          </button>
          <button type="button" data-demo="reset" aria-label="Close" onClick={reset}>
            <CloseMark />
          </button>
        </div>
        <div className="pond-cm-grid">
          <div className="pond-cm-stage">
            <div className={`pond-cm-preview${locked ? ' pond-cm-preview--off' : ''}`}>
              <div className="pond-cm-card">
                <div className="pond-cm-card-head">
                  <p className="pond-cm-who">Who’s coming?</p>
                  <p className="pond-cm-total">{guestTotal(counts)}</p>
                </div>
                {ROWS.map((row) => {
                  const value = counts[row.label]
                  return (
                    <div className={`pond-cm-row${highlight === row.label ? ' pond-cm-row--on' : ''}`} key={row.label}>
                      <div>
                        <p>{row.label}</p>
                        <small>{row.note}</small>
                      </div>
                      <div className="pond-cm-step">
                        <button type="button" data-demo={`dec-${row.label}`} aria-label={`Decrease ${row.label}`} disabled={locked || value <= row.min} onClick={() => setCount(row.label, value - 1)}>–</button>
                        <span>{value}</span>
                        <button type="button" data-demo={`inc-${row.label}`} aria-label={`Increase ${row.label}`} disabled={locked || value >= row.max} onClick={() => setCount(row.label, value + 1)}>+</button>
                      </div>
                    </div>
                  )
                })}
                <p className="pond-cm-rule">This place has a maximum of 16 guests, not including infants. If you’re bringing more than 2 pets, let your host know.</p>
                <p className="pond-cm-live" aria-live="polite">{live}</p>
              </div>
            </div>
          </div>
          <div className="pond-cm-docs" aria-hidden={!docsOpen} inert={!docsOpen ? true : undefined}>
            <div className="pond-cm-docs-in">
              <header className="pond-cm-head">
                <img className="pond-cm-icon" src="media/search/airbnb.png" alt="" width={52} height={52} />
                <div>
                  <h3 id={titleId}>Stay guest selector</h3>
                  <span className="pond-cm-stamp">
                    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="currentColor">
                      <path d="m16.66 4.52 2.83 2.83-2.83 2.83-2.83-2.83zM9 5v4H5V5zm10 10v4h-4v-4zM9 15v4H5v-4zm7.66-13.31L11 7.34 16.66 13l5.66-5.66zM11 3H3v8h8zm10 10h-8v8h8zm-10 0H3v8h8z" />
                    </svg>
                    Component
                  </span>
                  <p>A guest selector sets who is coming before a stay search</p>
                </div>
              </header>
              <div className="pond-cm-acts">
                <button type="button" data-demo="copy" className={`pond-cm-copy${copied ? ' pond-cm-copied' : ''}`} onClick={copyCode}>
                  <CopyMark done={copied} />
                  <span key={copied ? 'Copied' : 'Copy code'}>{copied ? 'Copied' : 'Copy code'}</span>
                </button>
                <div className="pond-cm-savewrap">
                  <button
                    type="button"
                    data-demo="save"
                    className="pond-cm-save"
                    aria-expanded={saveOpen}
                    aria-haspopup="dialog"
                    aria-label={saved ? 'Saved to board' : 'Save to board'}
                    onClick={() => {
                      setMoreOpen(false)
                      setSaveOpen((open) => !open)
                    }}
                  >
                    <SaveRibbon boards={picked.length} />
                    {saved ? 'Saved' : 'Save'}
                  </button>
                </div>
                <div className="pond-cm-more">
                  <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => { setSaveOpen(false); setMoreOpen((open) => !open) }}>
                    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                      <circle cx="5" cy="12" r="1.7" />
                      <circle cx="12" cy="12" r="1.7" />
                      <circle cx="19" cy="12" r="1.7" />
                    </svg>
                  </button>
                  {moreOpen ? (
                    <div className="pond-cm-menu" role="menu" aria-label="More actions">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          navigator.clipboard.writeText('https://screenpond.example/components/stay-guest-selector')
                          setMoreOpen(false)
                        }}
                      >
                        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                        Copy link
                      </button>
                    </div>
                  ) : null}
                </div>
                  {saveOpen ? (
                    <div className="pond-cm-boards" role="dialog" aria-label="Find or create a board">
                      <input
                        type="text"
                        value={boardQuery}
                        placeholder="Find or create a board"
                        aria-label="Find or create a board"
                        onChange={(event) => setBoardQuery(event.target.value)}
                      />
                      <ul>
                        {boards
                          .filter((board) => board.name.toLowerCase().includes(boardQuery.trim().toLowerCase()))
                          .map((board) => {
                            const on = picked.includes(board.name)
                            return (
                              <li key={board.name}>
                                <button
                                  type="button"
                                  data-demo={`board-${board.name}`}
                                  aria-pressed={on}
                                  onClick={() => {
                                    setPicked((current) => {
                                      const next = current.includes(board.name)
                                        ? current.filter((name) => name !== board.name)
                                        : [...current, board.name]
                                      setSaved(next.length > 0)
                                      return next
                                    })
                                  }}
                                >
                                  <span className={`pond-cm-check${on ? ' pond-cm-check--on' : ''}`} aria-hidden="true">
                                    {on ? (
                                      <svg viewBox="0 0 16 16">
                                        <path d="M3.4 8.2 6.3 11l6.3-6.4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                      </svg>
                                    ) : null}
                                  </span>
                                  <span className="pond-cm-board-name">{board.name}</span>
                                  <span className="pond-cm-board-count">{board.count}</span>
                                  <span className="pond-cm-board-marks" aria-hidden="true">
                                    {board.logos.map((logo) => (
                                      <svg key={logo} viewBox="0 0 24 24">
                                        <path d={LOGOS[logo]} />
                                      </svg>
                                    ))}
                                  </span>
                                </button>
                              </li>
                            )
                          })}
                        {boardQuery.trim() && !boards.some((board) => board.name.toLowerCase() === boardQuery.trim().toLowerCase()) ? (
                          <li>
                            <button
                              type="button"
                              data-demo="board-create"
                              onClick={() => {
                                const name = boardQuery.trim()
                                setBoards((current) => [...current, { name, count: 1, logos: [] }])
                                setPicked((current) => (current.includes(name) ? current : [...current, name]))
                                setSaved(true)
                                setBoardQuery('')
                              }}
                            >
                              <span className="pond-cm-check" aria-hidden="true" />
                              <span className="pond-cm-board-name">Create “{boardQuery.trim()}”</span>
                            </button>
                          </li>
                        ) : null}
                      </ul>
                    </div>
                  ) : null}
              </div>
              <div className="pond-cm-tabs" role="tablist" ref={tabsRef}>
                {TABS.map((item) => (
                  <button key={item} type="button" data-demo={`tab-${item}`} role="tab" aria-selected={tab === item} onClick={() => { setSaveOpen(false); setTab(item); setDocsScrolled(false); bodyRef.current?.scrollTo(0, 0) }}>{item}</button>
                ))}
                <span className={`pond-cm-tab-line${docsScrolled ? ' pond-cm-tab-line--on' : ''}`} aria-hidden="true" />
                <span className={`pond-cm-tab-mark${slide ? ' pond-cm-tab-mark--slide' : ''}`} aria-hidden="true" style={mark ? { left: mark.left, width: mark.width } : { width: 0 }} />
              </div>
              <div
                className="pond-cm-body"
                role="tabpanel"
                ref={bodyRef}
                onScroll={(event) => setDocsScrolled(event.currentTarget.scrollTop > 0)}
              >
                {tab === 'Overview' ? (
                  <>
                    <Section title="Summary">
                      <div className="pond-cm-copyblock">
                        {SUMMARY.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                      </div>
                    </Section>
                    <Section title="When to use">
                      <div className="pond-cm-copyblock"><p>{WHEN}</p></div>
                    </Section>
                  </>
                ) : null}
                {tab === 'How it works' ? (
                  <>
                    <Section title="Anatomy">
                      <ol className="pond-cm-spec">
                        {ANATOMY.map((item, index) => (
                          <li key={item.name}>
                            <span>{index + 1}.</span>
                            <div>
                              <h4>{item.name}</h4>
                              <p>{item.description}</p>
                            </div>
                          </li>
                        ))}
                      </ol>
                    </Section>
                    <Section title="Interaction">
                      <div className="pond-cm-copyblock"><p>{INTERACTION}</p></div>
                    </Section>
                    <Section title="States">
                      <div className="pond-cm-states">
                        {STATES.map((state) => (
                          <button key={state.name} type="button" data-demo={`state-${state.name}`} className={previewState === state.name ? 'pond-cm-chip--on' : undefined} onClick={() => applyState(state.name)}>{state.name}</button>
                        ))}
                      </div>
                      {activeState ? <p className="pond-cm-note">{activeState.description}</p> : null}
                    </Section>
                    <Section title="Variations">
                      <div className="pond-cm-states">
                        {VARIATIONS.map((item) => (
                          <button key={item.name} type="button" className={highlight === item.name ? 'pond-cm-chip--on' : undefined} onClick={() => setHighlight(item.name)}>{item.name}</button>
                        ))}
                      </div>
                      {activeVariation ? <p className="pond-cm-note">{activeVariation.description}</p> : null}
                    </Section>
                  </>
                ) : null}
                {tab === 'Guidance' ? (
                  <>
                    <Section title="Best practices">
                      <div className="pond-cm-copyblock"><p>{PRACTICES}</p></div>
                    </Section>
                    <Section title="Avoid when">
                      <div className="pond-cm-copyblock"><p>{AVOID}</p></div>
                    </Section>
                    <Section title="Accessibility">
                      <ul className="pond-cm-spec">
                        {ACCESS.map((item) => (
                          <li key={item.name}>
                            <div>
                              <h4>{item.name}</h4>
                              <p>{item.description}</p>
                              <p className="pond-cm-wcag">{item.wcag}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </Section>
                    <Section title="Content">
                      <ul className="pond-cm-spec">
                        {CONTENT.map((item) => (
                          <li key={item.name}>
                            <div>
                              <h4>{item.name}</h4>
                              <p>{item.description}</p>
                              <dl>
                                <div><dt>Do: </dt><dd>{item.do}</dd></div>
                                <div><dt>Don’t: </dt><dd>{item.dont}</dd></div>
                              </dl>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </Section>
                  </>
                ) : null}
                {tab === 'External links' ? (
                  <>
                    <Section title="Articles">
                      <ul className="pond-cm-links">
                        {articles.map((item) => (
                          <li key={item.url}>
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <span className="pond-cm-link-name">{item.name}</span>
                              <span className="pond-cm-link-desc">{item.description}</span>
                              <span className="pond-cm-link-visit">{item.visit}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </Section>
                    <Section title="Case studies">
                      <ul className="pond-cm-studies">
                        {studies.map((item) => (
                          <li key={item.url}>
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <span className="pond-cm-study-kicker">From the field</span>
                              <span className="pond-cm-study-name">{item.name}</span>
                              <span className="pond-cm-study-desc">{item.description}</span>
                              <span className="pond-cm-study-visit">{item.visit}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </Section>
                    <Section title="Libraries">
                      <ul className="pond-cm-libs">
                        {libraries.map((item) => (
                          <li key={item.url}>
                            <a href={item.url} target="_blank" rel="noreferrer">
                              <span className="pond-cm-lib-name">{item.name}</span>
                              <span className="pond-cm-lib-desc">{item.description}</span>
                              <span className="pond-cm-lib-visit">{item.visit}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </Section>
                  </>
                ) : null}
              </div>
            </div>
          </div>
        </div>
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
