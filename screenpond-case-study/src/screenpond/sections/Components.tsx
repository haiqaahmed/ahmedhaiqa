import { Panel } from '../shared'
import { ComponentModal } from './ComponentModal'

export function Components() {
  return (
    <section className="pond-beat pond-turn" id="play">
      <p className="pond-lbl">Components</p>
      <h2>Explore real, interactive components to understand how they behave, handle different states, and work in practice.</h2>
      <p>
        A component is one piece of an interface, like a search bar or a label picker. It looks simple in a
        screenshot, but someone had to decide what happens when the list is long, when nothing matches, when you change
        your mind or when you only use the keyboard. In Screenpond you can click, type, use keyboard shortcuts and make
        mistakes to see those decisions for yourself.
      </p>
      <Panel tone="leaf" sticker="green">
        <ComponentModal />
      </Panel>
    </section>
  )
}
