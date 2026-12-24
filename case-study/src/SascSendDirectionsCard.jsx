import { useId, useMemo, useState } from 'react'
import './sascSendDirectionsCard.css'

const RESOURCE = {
  name: 'Waterloo Police Station',
  category: 'Police Station',
  address: '200 Maple Grove Rd',
  status: 'Open Now',
  eta: '5 mins away',
  mapUrl: 'https://maps.app.goo.gl/efUswJBvDCky3iLy5',
}

function digitsOnly(value) {
  return value.replace(/\D/g, '').slice(0, 10)
}

function formatPhone(digits) {
  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function SascSendDirectionsCard() {
  const titleId = useId()
  const phoneId = useId()
  const [digits, setDigits] = useState('')
  const [sent, setSent] = useState(false)
  const [closed, setClosed] = useState(false)

  const displayPhone = useMemo(() => formatPhone(digits), [digits])
  const canSend = digits.length >= 10

  if (closed) {
    return (
      <div className="sasc-send-shell">
        <div className="sasc-send-backdrop" aria-hidden="true" />
        <div className="sasc-send sasc-send--closed">
          <p>Modal closed</p>
          <button type="button" className="sasc-send-reopen" onClick={() => setClosed(false)}>
            Open Send Directions
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="sasc-send-shell">
      <div className="sasc-send-backdrop" aria-hidden="true">
        <div className="sasc-send-backdrop-rail" />
        <div className="sasc-send-backdrop-panel">
          <div className="sasc-send-backdrop-search" />
          <div className="sasc-send-backdrop-card" />
          <div className="sasc-send-backdrop-card" />
          <div className="sasc-send-backdrop-card is-short" />
        </div>
        <div className="sasc-send-backdrop-map" />
      </div>

      <div
        className="sasc-send"
        role="dialog"
        aria-labelledby={titleId}
        aria-modal="false"
      >
        <div className="sasc-send-top">
          <div className="sasc-send-head">
            <h3 id={titleId}>Send Directions</h3>
            <p>Enter the survivors phone number to share this location</p>
          </div>
          <button
            type="button"
            className="sasc-send-close"
            aria-label="Close send directions"
            onClick={() => setClosed(true)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M7 7l10 10M17 7 7 17"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <section className="sasc-send-preview" aria-label="Message preview">
          <div className="sasc-send-preview-top">
            <span className="sasc-send-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path
                  d="M12 3.2 18.5 5.4v6.1c0 3.7-2.5 6.4-6.5 8.3-4-1.9-6.5-4.6-6.5-8.3V5.4L12 3.2Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="M9.2 12.1 11 13.8 14.9 9.8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <p className="sasc-send-preview-name">{RESOURCE.name}</p>
              <p className="sasc-send-preview-category">{RESOURCE.category}</p>
            </div>
          </div>

          <div className="sasc-send-message">
            <p className="sasc-send-greeting">Hey there’s a support resource close to you.</p>

            <div className="sasc-send-block">
              <p className="sasc-send-block-label">Location</p>
              <p className="sasc-send-block-value">{RESOURCE.name}</p>
              <p className="sasc-send-block-meta">{RESOURCE.address}</p>
            </div>

            <div className="sasc-send-meta-row">
              <span className="sasc-send-pill is-open">{RESOURCE.status}</span>
              <span className="sasc-send-meta-sep" aria-hidden="true" />
              <span className="sasc-send-eta">{RESOURCE.eta}</span>
            </div>

            <div className="sasc-send-block">
              <p className="sasc-send-block-label">Directions</p>
              <a
                className="sasc-send-link"
                href={RESOURCE.mapUrl}
                onClick={(event) => event.preventDefault()}
              >
                {RESOURCE.mapUrl}
              </a>
            </div>
          </div>
        </section>

        <section className="sasc-send-form" aria-label="Recipient">
          <label className="sasc-send-label" htmlFor={phoneId}>
            Send message to:
          </label>

          <div className="sasc-send-phone">
            <div className="sasc-send-country" aria-label="Country code Canada +1">
              <span className="sasc-send-flag" aria-hidden="true">
                <span className="sasc-send-flag-red" />
                <span className="sasc-send-flag-leaf" />
              </span>
              <span className="sasc-send-code">+1</span>
              <span className="sasc-send-caret" aria-hidden="true">
                ▾
              </span>
            </div>

            <div className="sasc-send-number">
              <span className="sasc-send-number-prefix" aria-hidden="true">
                #
              </span>
              <input
                id={phoneId}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                placeholder="(555) 123-4567"
                value={displayPhone}
                aria-describedby={`${phoneId}-hint`}
                onChange={(event) => {
                  setDigits(digitsOnly(event.target.value))
                  setSent(false)
                }}
              />
            </div>
          </div>

          <p id={`${phoneId}-hint`} className="sasc-send-hint">
            Canadian mobile number · 10 digits
          </p>

          <div className="sasc-send-segments" aria-hidden="true">
            <span className={digits.length >= 3 ? 'is-filled' : ''}>
              {digits.slice(0, 3).padEnd(3, '·')}
            </span>
            <span className={digits.length >= 6 ? 'is-filled' : ''}>
              {digits.slice(3, 6).padEnd(3, '·')}
            </span>
            <span className={digits.length >= 10 ? 'is-filled' : ''}>
              {digits.slice(6, 10).padEnd(4, '·')}
            </span>
          </div>

          <button
            type="button"
            className="sasc-send-submit"
            disabled={!canSend}
            onClick={() => setSent(true)}
          >
            Send details to caller
          </button>

          {sent ? (
            <p className="sasc-send-status" role="status" aria-live="polite">
              Message queued for +1 {displayPhone}
            </p>
          ) : null}
        </section>
      </div>
    </div>
  )
}
