import { Panel } from '../shared'
import { FlowModal } from './FlowModal'

export function Flows() {
  return (
    <section className="pond-beat pond-turn" id="flows">
      <p className="pond-lbl">Flows</p>
      <h2>Flows show every path and edge case, and they’re fully interactive.</h2>
      <p>
        A user flow is a set of connected decisions, not a row of screens. Some steps are required, some are optional,
        and some depend on a choice made earlier.
      </p>
      <Panel tone="leaf" sticker="sky">
        <FlowModal />
      </Panel>
    </section>
  )
}
