import { useEffect, useRef, useState } from 'react'
import './sascProductDemo.css'
import mapRoute from './westmountRoute.json'

const routeD = mapRoute.route
  .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point[0]} ${point[1]}`)
  .join(' ')

const pinStyle = {
  left: `${(mapRoute.pin[0] / mapRoute.width) * 100}%`,
  top: `${(mapRoute.pin[1] / mapRoute.height) * 100}%`,
}

const routeMid = mapRoute.route[Math.floor(mapRoute.route.length / 2)]
const travelStyle = {
  left: `${(routeMid[0] / mapRoute.width) * 100}%`,
  top: `${(routeMid[1] / mapRoute.height) * 100}%`,
}

const popupStyle = {
  left: `${(mapRoute.pin[0] / mapRoute.width) * 100 + 6}%`,
  top: `${Math.max(6, (mapRoute.pin[1] / mapRoute.height) * 100 - 24)}%`,
}

const SERVICES = [
  {
    id: 'police',
    name: 'Waterloo Police Station',
    tags: ['Police station', 'Emergency', 'Accessible'],
    hours: 'Open',
    distance: '0.1 km',
    kind: 'Police / emergency',
    recommended: true,
    mark: 'shield',
  },
  {
    id: 'hospital',
    name: 'Grand River Hospital',
    tags: ['Emergency', 'Urgent care'],
    hours: 'Open',
    distance: '1 km',
    kind: 'Hospital',
    mark: 'plus',
  },
  {
    id: 'clinic',
    name: 'Waterloo Walk In Clinic',
    tags: ['Health services'],
    hours: 'Open',
    distance: '0.1 km',
    kind: 'Crisis centre',
    mark: 'clinic',
  },
  {
    id: 'shelter',
    name: 'The Salvation Army KW_CFS',
    tags: ['Emergency', 'Shelter'],
    hours: 'Open',
    distance: '',
    kind: 'Shelter',
    mark: 'heart',
  },
]

function Mark({ type }) {
  if (type === 'shield') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3.2 18.5 5.4v6.1c0 3.7-2.5 6.4-6.5 8.3-4-1.9-6.5-4.6-6.5-8.3V5.4L12 3.2Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M9.2 12.1 11 13.8 14.9 9.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'plus') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 8.2v7.6M8.2 12h7.6" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }
  if (type === 'clinic') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="7.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M12 8.4v7.2M8.4 12h7.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 18.2s-5.6-3.4-5.6-7.1c0-1.8 1.4-3.2 3.1-3.2 1.1 0 2 .5 2.5 1.4.5-.9 1.4-1.4 2.5-1.4 1.7 0 3.1 1.4 3.1 3.2 0 3.7-5.6 7.1-5.6 7.1Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function MapArt() {
  return (
    <div className="sasc-demo-realmap">
      <img src="demo-map.webp" alt="" />
      <svg viewBox={`0 0 ${mapRoute.width} ${mapRoute.height}`} preserveAspectRatio="none">
        <path
          className="sasc-demo-route"
          d={routeD}
          pathLength="1"
          fill="none"
          stroke="#7c5cd6"
          strokeWidth="18"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g className="sasc-demo-caller">
          <circle cx={mapRoute.caller[0]} cy={mapRoute.caller[1]} r="16" fill="#101216" />
          <circle cx={mapRoute.caller[0]} cy={mapRoute.caller[1]} r="10" fill="#3d9be8" />
          <circle cx={mapRoute.caller[0]} cy={mapRoute.caller[1]} r="4" fill="#f7fbff" />
        </g>
      </svg>
    </div>
  )
}

export function SascProductDemo({ embedded = false }) {
  const frameRef = useRef(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (!embedded) return undefined
    const node = frameRef.current
    if (!node) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setPaused(!entry.isIntersecting),
      { threshold: 0.2 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [embedded])

  const Frame = embedded ? 'div' : 'section'

  return (
    <Frame
      ref={frameRef}
      className={`sasc-demo${embedded ? ' sasc-demo--embedded' : ''}${paused ? ' is-paused' : ''}`}
      aria-hidden={embedded ? true : undefined}
      aria-label={
        embedded
          ? undefined
          : 'Product demonstration. An operator at 45 Alexander Street West sees Waterloo Police Station recommended. A route draws to the station, then details are ready to send to the caller. Travel times shown are illustrative.'
      }
    >
      <div className="sasc-demo-ui" aria-hidden="true">
        <div className="sasc-demo-rail">
          <span className="is-on">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M15.6 15.6 19 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span>
            <svg viewBox="0 0 24 24">
              <rect x="6" y="5" width="12" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M9 9h6M9 12.5h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </span>
          <span className="sasc-demo-rail-bottom">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M12 4.5v2.2M12 17.3v2.2M4.5 12h2.2M17.3 12h2.2M6.6 6.6l1.6 1.6M15.8 15.8l1.6 1.6M17.4 6.6l-1.6 1.6M8.2 15.8l-1.6 1.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </span>
          <span>
            <svg viewBox="0 0 24 24">
              <path d="M9 7.5 5 12l4 4.5M5 12h9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        <div className="sasc-demo-panel">
          <div className="sasc-demo-brand">
            <span className="sasc-demo-logo">
              <svg viewBox="0 0 24 24">
                <path d="M12 17.4s-4.8-2.9-4.8-6c0-1.6 1.2-2.8 2.7-2.8.9 0 1.7.4 2.1 1.2.4-.8 1.2-1.2 2.1-1.2 1.5 0 2.7 1.2 2.7 2.8 0 3.1-4.8 6-4.8 6Z" fill="currentColor" />
              </svg>
            </span>
            <strong>SACS Waterloo</strong>
          </div>

          <div className="sasc-demo-search">
            <span>45 Alexander St W</span>
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M15.2 15.2 18.5 18.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </div>

          <div className="sasc-demo-chips">
            <span>Filters</span>
            <span>Pinned</span>
          </div>

          <div className="sasc-demo-list">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className={`sasc-demo-card${service.recommended ? ' is-recommended' : ''}`}
              >
                {service.recommended ? (
                  <p className="sasc-demo-best">Best option for survivor based off of filters</p>
                ) : null}
                <div className="sasc-demo-card-main">
                  <span className="sasc-demo-mark">
                    <Mark type={service.mark} />
                  </span>
                  <div>
                    <h3>{service.name}</h3>
                    <p>{service.tags.join(' · ')}</p>
                  </div>
                </div>
                <dl>
                  <div>
                    <dt>Hours</dt>
                    <dd>{service.hours}</dd>
                  </div>
                  {service.distance ? (
                    <div>
                      <dt>Distance</dt>
                      <dd>{service.distance}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Type</dt>
                    <dd>{service.kind}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>

          <div className="sasc-demo-user">
            <span />
            Louise, Amy
          </div>
        </div>

        <div className="sasc-demo-map">
          <div className="sasc-demo-shift">
            <MapArt />
            <div className="sasc-demo-pin" style={pinStyle}>
              <svg viewBox="0 0 24 32">
                <path d="M12 1.5c-5 0-8.5 3.7-8.5 8.7 0 6.4 8.5 16.2 8.5 16.2s8.5-9.8 8.5-16.2C20.5 5.2 17 1.5 12 1.5Z" fill="#f4f4f6" stroke="#14161c" strokeWidth="1.2" />
                <circle cx="12" cy="10" r="3.1" fill="#7c5cd6" />
              </svg>
            </div>
            <div className="sasc-demo-popup" style={popupStyle}>
              <div className="sasc-demo-popup-head">
                <strong>Waterloo Police Station</strong>
                <span>Police</span>
              </div>
              <dl>
                <div>
                  <dt>Hours</dt>
                  <dd>Open</dd>
                </div>
                <div>
                  <dt>Distance</dt>
                  <dd>0.1 km</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>Emergency</dd>
                </div>
              </dl>
              <div className="sasc-demo-send">Send details to caller</div>
            </div>
            <div className="sasc-demo-travel" style={travelStyle}>
              <span>
                <svg viewBox="0 0 24 24">
                  <path d="M5 15.5h14l-1.2-4.2a2 2 0 0 0-1.9-1.4H8.1a2 2 0 0 0-1.9 1.4L5 15.5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <circle cx="8" cy="16.2" r="1.1" fill="currentColor" />
                  <circle cx="16" cy="16.2" r="1.1" fill="currentColor" />
                </svg>
                5 Min
              </span>
              <span>
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="5.5" r="1.6" fill="currentColor" />
                  <path d="M10 20.5 11 13l-2.2-2.2 1.4-4.2h3.6l1.2 3.2L17 13l1 7.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                15 Min
              </span>
            </div>
          </div>
          <p className="sasc-demo-attr">© Esri, OpenStreetMap</p>
        </div>
      </div>
    </Frame>
  )
}
