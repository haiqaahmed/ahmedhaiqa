import type { CSSProperties } from 'react'
import { MediaSlot, Panel } from '../shared'
import { ConfettiWord } from './LaunchConfetti'

type WeeklyLogo = {
  name: string
  src: string
  bg: string
  ink?: string
  photo?: boolean
  fill?: boolean
}

const WEEKLY_LOGOS: WeeklyLogo[] = [
  { name: 'Figma', src: 'media/search/figma.svg', bg: '#ffffff', ink: '#1e1e1e' },
  { name: 'Gmail', src: 'media/search/gmail.png', bg: '#ffffff', photo: true },
  { name: 'Notion', src: 'media/search/notion.svg', bg: '#ffffff', ink: '#111111' },
  { name: 'Discord', src: 'media/search/discord.png', bg: '#5865f2', photo: true, fill: true },
  { name: 'Linear', src: 'media/search/linear.svg', bg: '#111111', ink: '#ffffff' },
  { name: 'Shopify', src: 'media/search/shopify.svg', bg: '#f4f8ef', ink: '#5e8e3e' },
  { name: 'Airbnb', src: 'media/search/airbnb.png', bg: '#ff5a5f', photo: true, fill: true },
  { name: 'Dropbox', src: 'media/search/dropbox.svg', bg: '#0061ff', ink: '#ffffff' },
  { name: 'Apple', src: 'media/search/apple.svg', bg: '#f5f5f7', ink: '#111111' },
  { name: 'Google', src: 'media/boards/google.svg', bg: '#ffffff', ink: '#4285f4' },
  { name: 'DocuSign', src: 'media/weekly-docusign.png', bg: '#d6fb00', photo: true, fill: true },
  { name: 'LinkedIn', src: 'media/weekly-linkedin.png', bg: '#0a66c2', photo: true, fill: true },
  { name: 'Lyft', src: 'media/weekly-lyft.png', bg: '#111111', photo: true },
  { name: 'Mercury', src: 'media/weekly-mercury.png', bg: '#f4f3f0', photo: true },
  { name: 'Netflix', src: 'media/weekly-netflix.png', bg: '#111111', photo: true },
  { name: 'Patreon', src: 'media/weekly-patreon.png', bg: '#ffffff', photo: true },
  { name: 'Pinterest', src: 'media/weekly-pinterest.png', bg: '#ffffff', photo: true },
  { name: 'Miro', src: 'media/weekly-miro.png', bg: '#ffd02f', photo: true, fill: true },
  { name: 'Medium', src: 'media/weekly-medium.png', bg: '#ffffff', photo: true },
  { name: 'Instatus', src: 'media/weekly-instatus.png', bg: '#ffffff', photo: true },
  { name: 'Framer', src: 'media/weekly-framer.png', bg: '#ffffff', photo: true },
  { name: 'Calendly', src: 'media/weekly-calendly.png', bg: '#ffffff', photo: true },
]

const WEEKLY_ROWS = 11
const WEEKLY_COLS = 13

function weeklyLogo(row: number, col: number) {
  return WEEKLY_LOGOS[(row * 5 + col * 3) % WEEKLY_LOGOS.length]
}

function WeeklyCard({ logo }: { logo: WeeklyLogo }) {
  return (
    <span
      className={`pond-wk-card${logo.fill ? ' pond-wk-card--fill' : ''}`}
      style={{ '--bg': logo.bg, '--ink': logo.ink ?? '#111111' } as CSSProperties}
    >
      {logo.photo ? (
        <img src={logo.src} alt="" />
      ) : (
        <i style={{ '--src': `url("${logo.src}")` } as CSSProperties} />
      )}
    </span>
  )
}

function NewEveryWeek() {
  return (
    <div className="pond-wk" aria-hidden="true">
      <div className="pond-wk-board">
        {Array.from({ length: WEEKLY_ROWS }, (_, row) => (
          <div className="pond-wk-row" key={row} style={{ '--row': row } as CSSProperties}>
            {Array.from({ length: WEEKLY_COLS }, (_, col) => {
              const logo = weeklyLogo(row, col)
              return <WeeklyCard key={`${row}-${col}-${logo.name}`} logo={logo} />
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Next() {
  return (
    <section className="pond-beat pond-turn" id="next">
      <p className="pond-lbl">What’s next</p>
      <h2>
        We just <ConfettiWord>launched</ConfettiWord>. Next come new examples every week, mobile with haptic feedback,
        and an MCP.
      </h2>
      <Panel tone="leaf" caption="A mobile example, with the haptic behind each tap">
        <div className="pond-stage pond-one">
          <MediaSlot name="mobile-shorts" />
        </div>
      </Panel>
      <div className="pond-duo pond-nx2">
        <Panel
          tone="sky"
          caption="New examples every week"
        >
          <div className="pond-stage pond-wk-stage">
            <NewEveryWeek />
          </div>
        </Panel>
        <Panel
          tone="lilac"
          caption="Screenpond MCP, coming soon"
        >
          <div className="pond-stage pond-mcp">
            <MediaSlot name="mcp" />
          </div>
        </Panel>
      </div>
    </section>
  )
}
