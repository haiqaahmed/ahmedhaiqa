const POINTS = [
  { name: 'Dribbble', x: 9, y: 78, side: 'right' },
  { name: 'Refero', x: 16, y: 58, side: 'right' },
  { name: 'Mobbin', x: 30, y: 40, side: 'above' },
  { name: '21st.dev', x: 80, y: 54, side: 'left' },
  { name: 'shadcn/ui', x: 88, y: 72, side: 'left' },
] as const

export function PositionChart() {
  return (
    <figure className="pond-map">
      <div className="pond-map-plot" role="img" aria-label="Graph of problem-solving depth and visual or functional emphasis. Screenpond sits high on problem-solving depth and toward the functional side. Mobbin, Refero and Dribbble sit toward the visual side. 21st.dev and shadcn/ui sit toward the functional side.">
        <span className="pond-map-y">Problem-solving depth →</span>
        <div className="pond-map-field">
          <svg className="pond-map-grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {[25, 50, 75].map((n) => (
              <g key={n}>
                <line x1={n} y1="0" x2={n} y2="100" />
                <line x1="0" y1={n} x2="100" y2={n} />
              </g>
            ))}
          </svg>
          {POINTS.map((point) => (
            <span
              key={point.name}
              className={`pond-map-pt pond-map-pt--${point.side}`}
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
            >
              <b />
              <em>{point.name}</em>
            </span>
          ))}
          <span className="pond-map-pt pond-map-pt--us" style={{ left: '90%', top: '14%' }}>
            <b />
            <em>
              Screenpond
              <small>Target positioning</small>
            </em>
          </span>
        </div>
        <div className="pond-map-x">
          <span>Visual</span>
          <span>Implementation depth →</span>
          <span>Functional</span>
        </div>
      </div>
      <figcaption>
        This graph places each product by problem-solving depth, and by whether it leans visual or functional.
      </figcaption>
    </figure>
  )
}
