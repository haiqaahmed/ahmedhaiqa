import { useCallback, useEffect, useId, useRef, useState } from 'react'
import './sascCompareSlider.css'

export function SascCompareSlider({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel = 'Before',
  afterLabel = 'After',
}) {
  const frameRef = useRef(null)
  const draggingRef = useRef(false)
  const labelId = useId()
  const [position, setPosition] = useState(50)
  const [frameWidth, setFrameWidth] = useState(0)

  const setFromClientX = useCallback((clientX) => {
    const frame = frameRef.current
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    if (rect.width <= 0) return
    const next = ((clientX - rect.left) / rect.width) * 100
    setPosition(Math.min(100, Math.max(0, next)))
  }, [])

  useEffect(() => {
    const frame = frameRef.current
    if (!frame) return undefined
    const sync = () => setFrameWidth(frame.getBoundingClientRect().width)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onMove = (event) => {
      if (!draggingRef.current) return
      event.preventDefault()
      const point = event.touches?.[0] ?? event
      setFromClientX(point.clientX)
    }
    const onUp = () => {
      draggingRef.current = false
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [setFromClientX])

  return (
    <div className="sasc-imgcmp">
      <div className="sasc-imgcmp-labels" aria-hidden="true">
        <span className="sasc-imgcmp-chip sasc-imgcmp-chip--before">{beforeLabel}</span>
        <span className="sasc-imgcmp-chip sasc-imgcmp-chip--after">{afterLabel}</span>
      </div>

      <div
        ref={frameRef}
        className="sasc-imgcmp-frame"
        onPointerDown={(event) => {
          draggingRef.current = true
          frameRef.current?.setPointerCapture?.(event.pointerId)
          setFromClientX(event.clientX)
        }}
      >
        <img
          className="sasc-imgcmp-img sasc-imgcmp-img--after"
          src={afterSrc}
          alt={afterAlt}
          draggable={false}
        />
        <div className="sasc-imgcmp-before" style={{ width: `${position}%` }}>
          <img
            className="sasc-imgcmp-img sasc-imgcmp-img--before"
            src={beforeSrc}
            alt={beforeAlt}
            draggable={false}
            style={frameWidth ? { width: `${frameWidth}px` } : undefined}
          />
        </div>

        <div className="sasc-imgcmp-handle" style={{ left: `${position}%` }}>
          <span className="sasc-imgcmp-line" />
          <button
            type="button"
            className="sasc-imgcmp-knob"
            aria-labelledby={labelId}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-valuetext={`${Math.round(position)} percent ${beforeLabel}, ${Math.round(100 - position)} percent ${afterLabel}`}
            role="slider"
            onKeyDown={(event) => {
              if (event.key === 'ArrowLeft') {
                event.preventDefault()
                setPosition((value) => Math.max(0, value - 2))
              }
              if (event.key === 'ArrowRight') {
                event.preventDefault()
                setPosition((value) => Math.min(100, value + 2))
              }
              if (event.key === 'Home') {
                event.preventDefault()
                setPosition(0)
              }
              if (event.key === 'End') {
                event.preventDefault()
                setPosition(100)
              }
            }}
            onPointerDown={(event) => {
              event.stopPropagation()
              draggingRef.current = true
            }}
          >
            <span className="sasc-imgcmp-knob-arrows" aria-hidden="true">
              ‹ ›
            </span>
          </button>
        </div>
      </div>

      <p id={labelId} className="sasc-imgcmp-hint">
        Drag the bar to compare {beforeLabel.toLowerCase()} and {afterLabel.toLowerCase()}
      </p>
    </div>
  )
}
