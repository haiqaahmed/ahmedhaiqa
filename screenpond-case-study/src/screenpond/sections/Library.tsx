import { Slider, type Slide } from '../shared'

const LIMITS: Slide[] = [
  {
    t: 'Pro paywall',
    q: 'How much can you do for free?',
    d: 'Anyone can read a component’s overview and try it for a moment before it locks. The code, How it works and Guidance come with Pro.',
    slot: 'limit-copy',
  },
  {
    t: 'Depth through summaries',
    q: 'How much do you see at once?',
    d: 'Long lists are cut short. The Companies page shows 16 companies, with the other 30+ behind Explore more, so a bot can’t scrape the whole set from one page.',
    slot: 'limit-set',
  },
  {
    t: 'Unlock Pattern',
    q: 'How many flows can you try?',
    d: 'You can scroll through about 6 to 9 references before the rest of the results blur and an unlock screen appears, with one clear button to the plans. People get enough to explore without seeing everything.',
    slot: 'limit-flows',
  },
  {
    t: 'Bot protection',
    q: 'What about bots that act like people?',
    d: 'AWS WAF Bot Control sits in front of the site and checks every request before it reaches the library.',
    slot: 'limit-bots',
  },
]

export function Library() {
  return (
    <section className="pond-beat pond-turn" id="library">
      <p className="pond-lbl">Protecting the library</p>
      <h2>Preventing scrapers from stealing our library</h2>
      <p>
        Our interactive components and flows are core to Screenpond’s business. Each example takes time to recreate with
        AI, validate, and document, making the library valuable but vulnerable to scraping.
      </p>
      <p>
        <strong>The challenge was balancing content protection with discovery.</strong> We needed to stop people from easily copying the whole library, without making it harder for potential customers to explore the product and see its value.
      </p>
      <Slider tall arrows={false} notePlace="below" label="Where exploration is restricted" dotsLabel="Restriction points" slides={LIMITS} />
    </section>
  )
}
