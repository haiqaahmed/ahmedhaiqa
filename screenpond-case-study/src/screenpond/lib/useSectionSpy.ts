import { useEffect, type RefObject } from 'react'

export type SpyItem = { id: string; sub?: boolean }

type Options = {
  /** Class names, already prefixed for the page. */
  on: string
  parent: string
  /** Restarts the marker's arrival animation. */
  arrive: string
  /** Optional class added a moment after arriving (e.g. a blink). */
  settle?: string
  markerHeight: number
  subIndent: number
}

/**
 * Side menu for a long case study: marks the section you're reading, marks its
 * parent when it's a nested item, and moves a small marker (a frog, a drone)
 * beside it. When the menu is a scrolling row on phones, keeps the link in view.
 */
export function useSectionSpy(
  navRef: RefObject<HTMLElement | null>,
  markerRef: RefObject<HTMLElement | null>,
  items: SpyItem[],
  { on, parent, arrive, settle, markerHeight, subIndent }: Options,
) {
  useEffect(() => {
    const nav = navRef.current
    const marker = markerRef.current
    if (!nav || !marker) return
    const links = [...nav.querySelectorAll<HTMLAnchorElement>('a')]
    const sections = items.map((item) => document.getElementById(item.id))
    let cur = -1
    let settleTimer = 0

    const spy = () => {
      let n = 0
      sections.forEach((s, i) => {
        if (s && s.getBoundingClientRect().top < window.innerHeight * 0.4) n = i
      })
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) n = sections.length - 1
      if (n === cur) return
      cur = n
      let p = n
      while (p > 0 && items[p].sub) p--
      links.forEach((a, i) => {
        a.classList.toggle(on, i === n)
        a.classList.toggle(parent, i === p && p !== n)
        if (i === n) a.setAttribute('aria-current', 'true')
        else a.removeAttribute('aria-current')
      })
      const link = links[n]
      marker.style.top = `${link.offsetTop + (link.offsetHeight - markerHeight) / 2}px`
      marker.style.left = items[n].sub ? `${subIndent}px` : '0'
      marker.classList.remove(arrive)
      if (settle) marker.classList.remove(settle)
      void marker.offsetWidth
      marker.classList.add(arrive)
      if (settle) {
        window.clearTimeout(settleTimer)
        settleTimer = window.setTimeout(() => marker.classList.add(settle), 480)
      }
      if (nav.scrollWidth > nav.clientWidth + 4) nav.scrollTo({ left: link.offsetLeft - 20 })
    }

    const recheck = () => {
      cur = -1
      spy()
    }
    window.addEventListener('scroll', spy, { passive: true })
    window.addEventListener('resize', recheck)
    // Check again whenever the page changes size, e.g. once styles and fonts load.
    const observer = new ResizeObserver(recheck)
    const main = nav.closest('.case-study-hero-layout')?.querySelector('main')
    if (main) observer.observe(main)
    observer.observe(nav)
    spy()
    return () => {
      window.removeEventListener('scroll', spy)
      window.removeEventListener('resize', recheck)
      observer.disconnect()
      window.clearTimeout(settleTimer)
    }
  }, [navRef, markerRef, items, on, parent, arrive, settle, markerHeight, subIndent])
}
