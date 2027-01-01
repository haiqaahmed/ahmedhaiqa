import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

const TABS = ['Overview', 'Walkthrough', 'Components', 'Suggested flows'] as const
type Tab = (typeof TABS)[number]

type Step = {
  id: string
  title: string
  short: string
  caption: string
  alt: string
  image: string
}

type Interaction = { id: string; title: string; shortTitle: string; stepId: string }
type Branch = {
  id: string
  parentInteractionId: string
  parentBranchId: string | null
  name: string
  description: string
  category: string
  outcome: string
  destinationInteractionId: string | null
  childInteractionIds: string[]
  stepId: string | null
  isDefault: boolean
}
type Nav = {
  rootInteractionId: string
  primaryInteractionIds: string[]
  interactions: Interaction[]
  branches: Branch[]
}
type Then = { to: string } | { backTo: string } | null
type Screen = {
  id: string
  name: string
  shotId: string
  isChoice: boolean
  then: Then
  next: { id: string; label: string; type: string; to?: string; backTo?: string }[]
  usual: string | null
  pathId: string | null
}
type Path = { id: string; label: string; type: string; from: string; screens: string[] }
type Graph = { main: string[]; start: string; screens: Record<string, Screen>; paths: Record<string, Path> }
type Route = { at: string; choices: Record<string, string> }
type NavState = { focus: { kind: 'interaction' | 'branch'; id: string } | null }

const STEPS: Step[] = [
  {
    id: 'discord-avatar-1',
    title: 'Open profile customization',
    short: 'Open profile',
    caption: 'Main Profile shows two ways in: Avatar & Decorations in the side panel, or the camera on the profile photo. Both open the same Select an Image dialog.',
    alt: 'Discord profile customization with Avatar & Decorations, a red banner, the current Discord logo avatar, and a widgets board on the right.',
    image: 'media/flows/step-1.png',
  },
  {
    id: 'discord-avatar-2',
    title: 'Select an image',
    short: 'Select image',
    caption: 'Select an Image branches three ways: Upload image continues to crop, Choose GIF is a Nitro edge path, and Recent avatar can skip straight to preview.',
    alt: 'Select an Image dialog over Discord profile settings with Upload Image, Choose GIF, and Recent Avatars.',
    image: 'media/flows/step-2.png',
  },
  {
    id: 'discord-avatar-3',
    title: 'Crop and apply',
    short: 'Crop',
    caption: 'Upload takes you through Edit Image. Crop with zoom and rotate, then Apply to return to profile customization with the new avatar staged.',
    alt: 'Edit Image dialog with a circular crop of a blue M avatar, zoom slider, Reset, Cancel, and Apply.',
    image: 'media/flows/step-3.png',
  },
  {
    id: 'discord-avatar-4',
    title: 'Preview the new avatar',
    short: 'Preview',
    caption: 'The profile preview and Avatar & Decorations slot update. A save bar asks you to keep or discard the change. Recent-avatar picks can land here without cropping.',
    alt: 'Discord profile customization showing the new blue M avatar with a Don’t forget to save your changes bar and Save.',
    image: 'media/flows/step-4.png',
  },
  {
    id: 'discord-avatar-5',
    title: 'Save the change',
    short: 'Save',
    caption: 'After Save, the save bar clears. The new avatar stays on Main Profile and in the profile preview.',
    alt: 'Discord profile customization with the new avatar applied and no unsaved-changes bar.',
    image: 'media/flows/step-5.png',
  },
]

const NAV: Nav = {
  rootInteractionId: 'discord-open',
  primaryInteractionIds: ['discord-open', 'discord-select', 'discord-crop', 'discord-preview', 'discord-save'],
  interactions: [
    { id: 'discord-open', title: 'Open profile customization', shortTitle: 'Open profile', stepId: 'discord-avatar-1' },
    { id: 'discord-select', title: 'Select an image', shortTitle: 'Select image', stepId: 'discord-avatar-2' },
    { id: 'discord-crop', title: 'Crop and apply', shortTitle: 'Crop', stepId: 'discord-avatar-3' },
    { id: 'discord-preview', title: 'Preview the new avatar', shortTitle: 'Preview', stepId: 'discord-avatar-4' },
    { id: 'discord-save', title: 'Save the change', shortTitle: 'Save', stepId: 'discord-avatar-5' },
  ],
  branches: [
    { id: 'discord-entry-side-panel', parentInteractionId: 'discord-open', parentBranchId: null, name: 'Avatar & Decorations', description: 'Open the avatar slot in the left customization panel.', category: 'primary', outcome: 'continue', destinationInteractionId: 'discord-select', childInteractionIds: [], stepId: null, isDefault: true },
    { id: 'discord-entry-profile-photo', parentInteractionId: 'discord-open', parentBranchId: null, name: 'Profile photo', description: 'Use the camera control on the live profile avatar.', category: 'alternative', outcome: 'continue', destinationInteractionId: 'discord-select', childInteractionIds: [], stepId: null, isDefault: false },
    { id: 'discord-upload', parentInteractionId: 'discord-select', parentBranchId: null, name: 'Upload image', description: '', category: 'primary', outcome: 'continue', destinationInteractionId: 'discord-crop', childInteractionIds: [], stepId: null, isDefault: true },
    { id: 'discord-gif', parentInteractionId: 'discord-select', parentBranchId: null, name: 'Choose GIF', description: 'Animated avatars need Nitro, so this capture stops at the upsell.', category: 'permission', outcome: 'terminal', destinationInteractionId: null, childInteractionIds: [], stepId: null, isDefault: false },
    { id: 'discord-recent', parentInteractionId: 'discord-select', parentBranchId: null, name: 'Recent avatar', description: 'Reusing a recent avatar skips cropping.', category: 'alternative', outcome: 'continue', destinationInteractionId: 'discord-preview', childInteractionIds: [], stepId: null, isDefault: false },
    { id: 'discord-crop-cancel', parentInteractionId: 'discord-crop', parentBranchId: null, name: 'Cancel crop', description: 'Cancel closes Edit Image and goes back to picking an image.', category: 'error_recovery', outcome: 'return', destinationInteractionId: 'discord-select', childInteractionIds: [], stepId: null, isDefault: false },
    { id: 'discord-discard', parentInteractionId: 'discord-preview', parentBranchId: null, name: 'Discard changes', description: 'Reset on the save bar drops the staged avatar.', category: 'error_recovery', outcome: 'return', destinationInteractionId: 'discord-open', childInteractionIds: [], stepId: null, isDefault: false },
  ],
}

const NAME_H = 28
const DOT = 13
const BOX_H = 31
const BOX_PAD = 12
const BOX_BORDER = 1.5
const PART_GAP = 8
const RETURN_ICON = 15
const CHEVRON = 14
const NAME_PAD = 9
const LINE_Y = NAME_H + 17
const ROW = 36
const TOUCH_ROW = 48
const MAX_ROWS = 5
const FIRST_ROW = 36
const NAME_GAP = 16
const CORNER = 9
const FROM_STEP = 24
const FROM_BOX = 36
const TRUNK_IN_BOX = 12
const ALONG = 20
const ROOM = 24
const INTO_BOX = 24
const ARROW = { width: 8, height: 6, gap: 3 }
const PAD_Y = 16
const FADE = 28
const TYPES: Record<string, string> = { edge_case: 'edge', error_recovery: 'recovery', permission: 'permission' }

const interactionById = (id: string) => NAV.interactions.find((item) => item.id === id) || null
const branchById = (id: string) => NAV.branches.find((item) => item.id === id) || null
const interactionLabel = (item: Interaction | null) => item?.shortTitle || item?.title || 'Untitled'
const branchesFor = (id: string) => NAV.branches.filter((branch) => branch.parentInteractionId === id && !branch.parentBranchId)
const nestedBranchesFor = (id: string) => NAV.branches.filter((branch) => branch.parentBranchId === id)
const childInteractions = (branch: Branch) => branch.childInteractionIds.map((id) => interactionById(id)).filter((item): item is Interaction => Boolean(item))
const stepById = (id: string) => STEPS.find((step) => step.id === id) || STEPS[0]

function flowGraph(): Graph {
  const pictured = new Set(STEPS.map((step) => step.id))
  const hasShot = (item: { stepId?: string | null } | null) => Boolean(item?.stepId && pictured.has(item.stepId))
  const main = NAV.primaryInteractionIds.filter((id) => interactionById(id))
  const graph: Graph = { main, start: main[0], screens: {}, paths: {} }

  function ending(branch: Branch, after: string): Then {
    const id = branch.destinationInteractionId
    if (!id || !['continue', 'return'].includes(branch.outcome) || !hasShot(interactionById(id))) return null
    const at = main.indexOf(id)
    return branch.outcome === 'return' || (at >= 0 && at <= main.indexOf(after)) ? { backTo: id } : { to: id }
  }
  function isShown(branch: Branch, after: string): boolean {
    if (hasShot(branch) || childInteractions(branch).some(hasShot) || ending(branch, after) || branch.outcome === 'terminal') return true
    return nestedBranchesFor(branch.id).some((nested) => isShown(nested, after))
  }
  function rejoins(path: Path) {
    const then = graph.screens[path.screens.at(-1)!].then
    const to = then && 'to' in then ? then.to : null
    if (!to) return Infinity
    return main.includes(to) ? main.indexOf(to) : -1
  }
  function addPath(branch: Branch, from: string, after: string) {
    const children = childInteractions(branch).filter((item) => hasShot(item) && !graph.screens[item.id])
    const label = branch.name || 'Untitled path'
    const isChoice = !hasShot(branch) && !children.length
    const items = hasShot(branch) || isChoice ? [branch, ...children] : children
    const path: Path = { id: branch.id, label, type: TYPES[branch.category] ?? 'alternative', from, screens: items.map((item) => item.id) }
    graph.paths[branch.id] = path
    items.forEach((item, index) => {
      graph.screens[item.id] = {
        id: item.id,
        name: index ? interactionLabel(item as Interaction) : label,
        shotId: isChoice ? graph.screens[from].shotId : (item as Interaction).stepId || (item as Branch).stepId || graph.screens[from].shotId,
        isChoice,
        then: index < items.length - 1 ? { to: items[index + 1].id } : ending(branch, after),
        next: [],
        usual: null,
        pathId: branch.id,
      }
    })
    items.forEach((item, index) => {
      addPaths(item.id, [...(index ? [] : nestedBranchesFor(branch.id)), ...(item === branch ? [] : branchesFor(item.id))], after)
    })
    return path
  }
  function addPaths(from: string, branches: Branch[], after: string) {
    const screen = graph.screens[from]
    const shown = branches.filter((branch) => !graph.paths[branch.id] && isShown(branch, after))
    const added = shown.map((branch) => addPath(branch, from, after))
    const usual = shown.find((branch) => (branch.isDefault || branch.category === 'primary') && screen.then && 'to' in screen.then && ending(branch, after) && 'to' in (ending(branch, after) as object) && (ending(branch, after) as { to: string }).to === screen.then.to)
    screen.usual = usual?.id ?? null
    const isUsual = (path: Path) => path.id === screen.usual
    const alternatives = added.filter((path) => path.type === 'alternative').sort((a, b) => rejoins(a) - rejoins(b) || Number(isUsual(b)) - Number(isUsual(a)))
    const others = added.filter((path) => path.type !== 'alternative')
    screen.next.push(...[...alternatives, ...others].map(({ id, label, type, screens }) => {
      const first = graph.screens[screens[0]]
      return { id, label, type, ...(first.isChoice ? first.then : { to: first.id }) }
    }))
  }

  main.forEach((id, index) => {
    const item = interactionById(id)!
    graph.screens[id] = {
      id,
      name: interactionLabel(item),
      shotId: item.stepId,
      isChoice: false,
      then: main[index + 1] ? { to: main[index + 1] } : null,
      next: [],
      usual: null,
      pathId: null,
    }
  })
  for (const id of main) addPaths(id, branchesFor(id), id)
  for (const screen of Object.values(graph.screens)) {
    const dest = screen.then && ('to' in screen.then ? screen.then.to : screen.then.backTo)
    if (dest && !graph.screens[dest]) screen.then = null
  }
  return graph
}

const GRAPH = flowGraph()

const DEMO_OPEN = "I'm opening the change profile photo flow."
const DEMO_STEPS: { target: string; wait?: number; say: string }[] = [
  { target: 'path-discord-entry-profile-photo', wait: 2200, say: "I'm starting from the profile photo, the other way into this flow." },
  { target: 'next', wait: 2000, say: "I'm going to Select an image." },
  { target: 'path-discord-gif', wait: 2400, say: "I'm trying Choose GIF. Animated avatars need Nitro, so this path stops here." },
  { target: 'path-discord-upload', wait: 2000, say: "I'm going back to Upload image, the usual path." },
  { target: 'next', wait: 2000, say: "I'm cropping the new photo." },
  { target: 'path-discord-crop-cancel', wait: 2200, say: "I'm cancelling the crop, which returns me to picking an image." },
  { target: 'next', wait: 2000, say: "I'm going back to Select an image." },
  { target: 'path-discord-recent', wait: 2400, say: "I'm picking a recent avatar, which skips cropping." },
  { target: 'next', wait: 2000, say: "I'm previewing the new avatar." },
  { target: 'path-discord-discard', wait: 2400, say: "I'm discarding the change, which takes me back to the start." },
  { target: 'path-discord-entry-side-panel', wait: 2000, say: "I'm starting again from Avatar & Decorations." },
  { target: 'next', wait: 1800, say: "I'm walking the main path from here." },
  { target: 'next', wait: 1800, say: "I'm cropping, then applying the photo." },
  { target: 'next', wait: 1800, say: "I'm previewing the staged avatar." },
  { target: 'next', wait: 2200, say: "I'm saving, so the new photo stays on the profile." },
  { target: 'reset', wait: 1800, say: "I'm starting the flow over." },
]

function pathsAround(id: string) {
  const around: Path[] = []
  for (let path = GRAPH.paths[GRAPH.screens[id]?.pathId || '']; path; path = GRAPH.paths[GRAPH.screens[path.from].pathId || '']) around.push(path)
  return around
}
function screenOf(id: string) {
  let at = id
  while (GRAPH.screens[at].isChoice) at = GRAPH.paths[GRAPH.screens[at].pathId!].from
  return at
}
function mainStepOf(id: string) {
  return pathsAround(id).at(-1)?.from ?? id
}
function pathFrom(choices: Record<string, string>, id: string) {
  const chosen = GRAPH.paths[choices[id]]
  return chosen?.from === id ? chosen : GRAPH.paths[GRAPH.screens[id].usual || '']
}
function routeOf(choices: Record<string, string>) {
  const route: string[] = []
  const seen = new Set<string>()
  let id: string | undefined = GRAPH.main[0]
  while (id && !seen.has(id)) {
    seen.add(id)
    route.push(id)
    const nextThen: Then = GRAPH.screens[id].then
    id = pathFrom(choices, id)?.screens[0] ?? (nextThen && 'to' in nextThen ? nextThen.to : undefined)
  }
  return route
}
function without(choices: Record<string, string>, drop: (from: string, pathId: string) => boolean) {
  return Object.fromEntries(Object.entries(choices).filter(([from, pathId]) => !drop(from, pathId)))
}
function settle(at: string, choices: Record<string, string>): Route {
  const lasting = without(choices, (_from, pathId) => GRAPH.paths[pathId]?.type !== 'alternative')
  const reached = new Set([...routeOf(choices), ...routeOf(lasting)])
  return { at, choices: without(choices, (from, pathId) => !reached.has(from) || GRAPH.screens[from].usual === pathId) }
}
function goTo(state: Route, id: string): Route {
  if (!GRAPH.screens[id]) return state
  const needed = pathsAround(id)
  if (GRAPH.screens[id].isChoice) return choose(state, needed[0])
  let choices = { ...state.choices, ...Object.fromEntries(needed.map((path) => [path.from, path.id])) }
  let route = routeOf(choices)
  while (!route.includes(id)) {
    const last = route.findLast((from) => choices[from] && !needed.some((path) => path.id === choices[from]))
    if (!last) break
    choices = without(choices, (from) => from === last)
    route = routeOf(choices)
  }
  choices = without(choices, (from, pathId) => GRAPH.paths[pathId]?.type !== 'alternative' && route.indexOf(id) <= route.indexOf(from))
  return settle(id, choices)
}
function choose(state: Route, path: Path): Route {
  const next = goTo(state, path.from)
  return settle(next.at, { ...next.choices, [path.from]: path.id })
}
function startRoute(): Route {
  return { at: GRAPH.start, choices: {} }
}
function stepRoute(state: Route, direction: number): Route | null {
  const route = routeOf(state.choices)
  const screens = route.filter((id) => !GRAPH.screens[id].isChoice)
  const next = screens[screens.indexOf(state.at) + direction]
  if (next) return goTo(state, next)
  const last = GRAPH.screens[route.at(-1)!]
  if (direction < 0 || !last?.then || !('backTo' in last.then)) return null
  return goTo({ ...state, choices: without(state.choices, (_from, pathId) => pathId === last.pathId) }, last.then.backTo)
}
function pressScreen(state: Route, id: string): Route {
  const path = GRAPH.paths[GRAPH.screens[id]?.pathId || '']
  if (!path || path.screens[0] !== id || (path.type !== 'alternative' && !GRAPH.screens[id].isChoice)) return goTo(state, id)
  if (pathFrom(state.choices, path.from) !== path) return choose(state, path)
  if (state.at !== screenOf(path.from)) return goTo(state, id)
  return settle(state.at, without(state.choices, (_from, pathId) => pathId === path.id))
}
function chosenHere(state: Route) {
  const route = routeOf(state.choices)
  let chosen: string | null = null
  for (const id of route.slice(route.indexOf(state.at) + 1)) {
    const path = GRAPH.paths[GRAPH.screens[id].pathId || '']
    if (path?.from !== (chosen ?? state.at)) break
    chosen = id
    if (!GRAPH.screens[id].isChoice) break
  }
  return chosen
}
function navForScreen(id: string): NavState {
  if (interactionById(id)) return { focus: { kind: 'interaction', id } }
  if (branchById(id)) return { focus: { kind: 'branch', id } }
  return { focus: { kind: 'interaction', id: GRAPH.start } }
}

const rowY = (row: number, pitch = ROW) => LINE_Y + FIRST_ROW + (row - 1) * pitch
const diagramHeight = (rows: number, pitch = ROW) => (rows ? rowY(rows, pitch) + BOX_H / 2 + 4 : LINE_Y + DOT / 2 + 6)
const sum = (list: number[]) => list.reduce((total, value) => total + value, 0)

function boxParts(path: Path, index: number, open: boolean) {
  const last = GRAPH.screens[path.screens.at(-1)!]
  const isLast = !open || index === path.screens.length - 1
  return {
    label: GRAPH.screens[path.screens[index]].name,
    steps: !open && path.screens.length > 1 ? `${path.screens.length} steps` : '',
    back: isLast && last.then && 'backTo' in last.then ? GRAPH.screens[last.then.backTo].name : '',
  }
}
function diagramTexts() {
  return [...new Set([...Object.values(GRAPH.screens).map((screen) => screen.name), ...Object.values(GRAPH.paths).map((path) => `${path.screens.length} steps`)])]
}
function widestGap(most: number, fits: (gap: number) => boolean) {
  if (most <= NAME_GAP || !fits(NAME_GAP)) return NAME_GAP
  if (fits(most)) return most
  let [low, high] = [NAME_GAP, most]
  while (high - low > 0.1) {
    const middle = (low + high) / 2
    if (fits(middle)) low = middle
    else high = middle
  }
  return low
}
function same(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5
}
function round(value: number) {
  return Math.round(value * 10) / 10
}
function roundedPath(points: { x: number; y: number }[], radius = 5) {
  const pts = points.filter((point, index) => index === 0 || !same(point, points[index - 1]))
  if (!pts.length) return ''
  let d = `M${round(pts[0].x)} ${round(pts[0].y)}`
  for (let i = 1; i < pts.length - 1; i += 1) {
    const prev = pts[i - 1]
    const cur = pts[i]
    const next = pts[i + 1]
    const inLen = Math.hypot(cur.x - prev.x, cur.y - prev.y)
    const outLen = Math.hypot(next.x - cur.x, next.y - cur.y)
    const r = Math.min(radius, inLen / 2, outLen / 2)
    const a = { x: cur.x - ((cur.x - prev.x) / inLen) * r, y: cur.y - ((cur.y - prev.y) / inLen) * r }
    const b = { x: cur.x + ((next.x - cur.x) / outLen) * r, y: cur.y + ((next.y - cur.y) / outLen) * r }
    d += ` L${round(a.x)} ${round(a.y)} Q${round(cur.x)} ${round(cur.y)} ${round(b.x)} ${round(b.y)}`
  }
  const last = pts[pts.length - 1]
  if (pts.length > 1) d += ` L${round(last.x)} ${round(last.y)}`
  return d
}

type Box = { id: string; pathId: string; index: number; left: number; w: number; row: number; parts: { label: string; steps: string; back: string } }
type Link = { kind: string; from: string; to: string; on: boolean }

function layoutDiagram(state: Route, widthOf: (text: string) => number, room = 0) {
  const route = routeOf(state.choices)
  const follows = (from: string, to: string) => route.includes(from) && route[route.indexOf(from) + 1] === to
  const around = new Set(pathsAround(state.at).map((path) => path.id))
  const isOpen = (path: Path) => around.has(path.id) || state.choices[path.from] === path.id
  const openId = mainStepOf(state.at)
  const openIndex = GRAPH.main.indexOf(openId)
  const steps = GRAPH.main.map((id) => {
    const screen = GRAPH.screens[id]
    return { id, w: widthOf(screen.name) + NAME_PAD * 2 + (screen.next.length ? CHEVRON + 2 : 0), x: 0 }
  })
  const boxes: Box[] = []
  const links: Link[] = []
  const taken = new Map<number, [number, number][]>()
  const take = (row: number, from: number, to: number) => taken.set(row, [...(taken.get(row) ?? []), [from, to]])
  const isFree = (row: number, from: number, to: number) => (taken.get(row) ?? []).every(([a, b]) => to + PART_GAP <= a || from >= b + PART_GAP)

  function boxesOf(path: Path) {
    const open = isOpen(path)
    return path.screens.slice(0, open ? undefined : 1).map((id, index) => {
      const parts = boxParts(path, index, open)
      const extra = [parts.steps, parts.back].filter(Boolean)
      const w = BOX_PAD * 2 + BOX_BORDER * 2 + widthOf(parts.label) + sum(extra.map((text) => PART_GAP + widthOf(text))) + (parts.back ? RETURN_ICON + 4 : 0)
      return { id, pathId: path.id, index, parts, w, left: 0, row: 0 }
    })
  }
  const spanOf = (path: Path) => sum(boxesOf(path).map((box) => box.w + ALONG)) - ALONG

  function place(path: Path, at: { left: number; trunk: number; trunkRow: number; minRow: number }) {
    const own = boxesOf(path)
    own.forEach((box, index) => {
      box.left = index ? own[index - 1].left + own[index - 1].w + ALONG : at.left
      own.slice(0, index).forEach((before) => {
        for (const { id } of GRAPH.screens[before.id].next) {
          const nested = GRAPH.paths[id]
          const then = GRAPH.screens[nested.screens.at(-1)!].then
          if (then && 'to' in then && then.to === box.id) box.left = Math.max(box.left, before.left + FROM_BOX + spanOf(nested) + ROOM - INTO_BOX)
        }
      })
    })
    const last = own.at(-1)!
    const end = last.left + last.w
    const then = GRAPH.screens[path.screens.at(-1)!].then
    const to = then && 'to' in then ? then.to : null
    const target = to && !GRAPH.main.includes(to) ? boxes.find((box) => box.id === to) : null
    const reach = to && GRAPH.main.includes(to) ? Infinity : target ? target.left + INTO_BOX : end
    let row = at.minRow
    while (!isFree(row, at.trunk, reach)) row += 1
    take(row, at.trunk, reach)
    for (let between = at.trunkRow + 1; between < row; between += 1) take(between, at.trunk, at.trunk)
    boxes.push(...own.map((box) => Object.assign(box, { row })))
    links.push({ kind: 'enter', from: path.from, to: own[0].id, on: follows(path.from, own[0].id) })
    own.slice(1).forEach((box, index) => links.push({ kind: 'along', from: own[index].id, to: box.id, on: follows(own[index].id, box.id) }))
    if (to && GRAPH.main.includes(to)) links.push({ kind: 'leave', from: last.id, to, on: follows(path.screens.at(-1)!, to) })
    else if (target && to) links.push({ kind: 'into', from: last.id, to, on: follows(path.screens.at(-1)!, to) })
    if (isOpen(path)) {
      for (const box of [...own].reverse()) hang(GRAPH.screens[box.id].next, { left: box.left + FROM_BOX, trunk: box.left + TRUNK_IN_BOX, trunkRow: row })
    }
    return row
  }
  function hang(next: Screen['next'], at: { left: number; trunk: number; trunkRow: number }) {
    let minRow = at.trunkRow + 1
    for (const { id } of next) minRow = place(GRAPH.paths[id], { ...at, minRow }) + 1
  }
  hang(GRAPH.screens[openId]?.next ?? [], { left: FROM_STEP, trunk: 0, trunkRow: 0 })

  const rejoined = links.filter((link) => link.kind === 'leave').map((link) => {
    const { row } = boxes.find((box) => box.id === link.from)!
    return { index: GRAPH.main.indexOf(link.to), right: Math.max(...boxes.filter((box) => box.row <= row).map((box) => box.left + box.w)) }
  }).sort((a, b) => a.index - b.index)

  function centres(before: number, after: number) {
    const xs: number[] = []
    steps.forEach((step, index) => {
      const last = steps[index - 1]
      xs.push(last ? xs[index - 1] + (last.w + step.w) / 2 + (index <= openIndex ? before : after) : step.w / 2)
    })
    for (const { index, right } of rejoined) {
      const missing = xs[openIndex] + right + ROOM - xs[index]
      if (missing > 0) xs.forEach((_x, at) => { if (at > openIndex) xs[at] += missing * Math.min(1, (at - openIndex) / (index - openIndex)) })
    }
    return xs
  }
  const fits = (xs: number[]) => xs.at(-1)! + steps.at(-1)!.w / 2 <= room
  const reach = Math.max(0, ...boxes.map((box) => box.left + box.w))
  const even = widestGap(room, (gap) => fits(centres(gap, gap)))
  const before = widestGap(even, (gap) => centres(gap, gap)[openIndex] + reach <= room)
  const placed = centres(before, widestGap(room, (gap) => fits(centres(before, gap))))
  steps.forEach((step, index) => { step.x = placed[index] })
  boxes.forEach((box) => { box.left += placed[openIndex] })
  steps.slice(1).forEach((step, index) => links.push({ kind: 'main', from: steps[index].id, to: step.id, on: index < openIndex }))
  const rows = Math.max(0, ...boxes.map((box) => box.row))
  const width = Math.max(...steps.map((step) => step.x + step.w / 2), ...boxes.map((box) => box.left + box.w), 0)
  const current = GRAPH.screens[state.at].pathId ? state.at : chosenHere(state)
  return { steps, boxes, links, rows, width, openId, route, current }
}

function linkShape(link: Link, at: (id: string) => { x: number; y: number }, layout: ReturnType<typeof layoutDiagram>) {
  const from = at(link.from)
  const to = at(link.to)
  const box = (id: string) => layout.boxes.find((item) => item.id === id)
  if (link.kind === 'main') return { d: `M${from.x} ${LINE_Y}L${to.x} ${LINE_Y}`, arrow: '' }
  if (link.kind === 'enter') {
    const start = box(link.from) ? { x: from.x + TRUNK_IN_BOX, y: from.y + BOX_H / 2 } : { x: from.x, y: LINE_Y + DOT / 2 }
    return { d: roundedPath([start, { x: start.x, y: to.y }, { x: to.x, y: to.y }], CORNER), arrow: '' }
  }
  const right = from.x + box(link.from)!.w
  if (link.kind === 'along') return { d: `M${right} ${from.y}L${to.x} ${to.y}`, arrow: '' }
  const x = link.kind === 'leave' ? to.x : to.x + INTO_BOX
  const tip = (link.kind === 'leave' ? LINE_Y + DOT / 2 : to.y + BOX_H / 2) + ARROW.gap
  const base = tip + ARROW.height
  return {
    d: roundedPath([{ x: right, y: from.y }, { x, y: from.y }, { x, y: base - 1 }], CORNER),
    arrow: `M${x} ${tip}L${x + ARROW.width / 2} ${base}L${x - ARROW.width / 2} ${base}Z`,
  }
}

function mostRows(widthOf: (text: string) => number) {
  return Math.max(0, ...Object.keys(GRAPH.screens).map((id) => layoutDiagram(goTo(startRoute(), id), widthOf).rows))
}

function flowCode() {
  const steps = STEPS.map((step) => ` {\n id: ${JSON.stringify(step.id)},\n title: ${JSON.stringify(step.title)},\n caption: ${JSON.stringify(step.caption)},\n },`).join('\n')
  const entries = [
    { id: 'entry-side-panel', label: 'Avatar & Decorations', joinsStepId: 'discord-avatar-2' },
    { id: 'entry-profile-photo', label: 'Profile photo', joinsStepId: 'discord-avatar-2' },
  ].map((entry) => ` {\n id: ${JSON.stringify(entry.id)},\n label: ${JSON.stringify(entry.label)},\n joinsStepId: ${JSON.stringify(entry.joinsStepId)},\n },`).join('\n')
  const options = [
    { id: 'opt-upload', label: 'Upload image', kind: 'path', toStepId: 'discord-avatar-3', note: '' },
    { id: 'opt-gif', label: 'Choose GIF', kind: 'edge', toStepId: null, note: 'Nitro' },
    { id: 'opt-recent', label: 'Recent avatar', kind: 'edge', toStepId: 'discord-avatar-4', note: 'Skips crop' },
  ].map((option) => ` {\n id: ${JSON.stringify(option.id)},\n label: ${JSON.stringify(option.label)},\n kind: ${JSON.stringify(option.kind)},\n toStepId: ${JSON.stringify(option.toStepId)},\n note: ${JSON.stringify(option.note)},\n },`).join('\n')
  const files = [
    ['steps.js', `export const steps = [\n${steps}\n]\n`],
    ['tree.js', `export const entries = [\n${entries}\n]\n\nexport const fork = {\n fromStepId: "discord-avatar-2",\n options: [\n${options}\n ],\n}\n`],
    ['ChangeProfilePhoto.jsx', `import { useMemo, useState } from 'react'\nimport { steps } from './steps'\nimport { entries, fork } from './tree'\n\nexport function ChangeProfilePhoto() {\n const [index, setIndex] = useState(0)\n const [entryId, setEntryId] = useState(entries[0]?.id || null)\n const [forkId, setForkId] = useState(null)\n const step = steps[index]\n const forkOptions = useMemo(\n () => (fork && step?.id === fork.fromStepId ? fork.options : []),\n [step?.id],\n )\n\n if (!step) return null\n\n return (\n <section>\n <div>\n <p>Start from</p>\n {entries.map((entry) => (\n <button\n key={entry.id}\n type="button"\n aria-pressed={entryId === entry.id}\n onClick={() => {\n setEntryId(entry.id)\n const join = steps.findIndex((item) => item.id === entry.joinsStepId)\n setIndex(join >= 0 ? join : 0)\n setForkId(null)\n }}\n >\n {entry.label}\n </button>\n ))}\n </div>\n <p>\n Step {index + 1} / {steps.length}\n </p>\n <h2>{step.title}</h2>\n <p>{step.caption}</p>\n {forkOptions.length ? (\n <div>\n <p>Choose a path</p>\n {forkOptions.map((option) => (\n <button\n key={option.id}\n type="button"\n aria-pressed={forkId === option.id}\n onClick={() => {\n setForkId(option.id)\n if (option.toStepId) {\n const next = steps.findIndex((item) => item.id === option.toStepId)\n if (next >= 0) setIndex(next)\n }\n }}\n >\n {option.label}\n <span>{option.kind}</span>\n </button>\n ))}\n </div>\n ) : null}\n <div>\n <button type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0}>\n Back\n </button>\n <button\n type="button"\n onClick={() => setIndex((current) => Math.min(steps.length - 1, current + 1))}\n disabled={index === steps.length - 1}\n >\n Continue\n </button>\n </div>\n </section>\n )\n}\n`],
  ] as const
  return files.map(([name, code]) => `// ${name}\n${code.trimEnd()}\n`).join('\n')
}

function outcomeText(branch: Branch) {
  if (branch.outcome === 'terminal') return 'Ends here'
  const name = interactionLabel(interactionById(branch.destinationInteractionId || ''))
  if (branch.outcome === 'return') return name ? `Return to ${name}` : ''
  if (branch.outcome === 'continue') return name ? name : ''
  return ''
}
function sharedOutcome(branches: Branch[]) {
  if (branches.length < 2) return null
  const [first] = branches
  const same = branches.every((branch) => branch.outcome === first.outcome && branch.destinationInteractionId === first.destinationInteractionId)
  if (!same || !first.destinationInteractionId) return null
  const name = interactionLabel(interactionById(first.destinationInteractionId))
  const quantifier = branches.length === 2 ? 'Both paths' : 'All paths'
  return `${quantifier} ${first.outcome === 'return' ? 'return to' : 'continue to'} ${name}.`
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
function SaveRibbon({ saved }: { saved: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M6 3L6 21L12 16.5L18 21L18 3Z" />
    </svg>
  )
}

function FlowDiagram({ state, onPress }: { state: Route; onPress: (id: string) => void }) {
  const texts = useMemo(() => diagramTexts(), [])
  const rulerRef = useRef<HTMLDivElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const [widths, setWidths] = useState<Map<string, number> | null>(null)
  const [areaWidth, setAreaWidth] = useState(0)
  const [more, setMore] = useState({ left: 0, right: 0, above: 0, below: 0 })
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
  const pitch = coarse ? TOUCH_ROW : ROW
  const widthOf = widths ? (text: string) => widths.get(text) ?? text.length * 8 : null

  useLayoutEffect(() => {
    const measure = () => setWidths(new Map([...(rulerRef.current?.children || [])].map((el) => [el.textContent || '', (el as HTMLElement).offsetWidth])))
    measure()
    document.fonts?.addEventListener('loadingdone', measure)
    return () => document.fonts?.removeEventListener('loadingdone', measure)
  }, [texts])

  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area) return undefined
    const look = () => {
      const style = getComputedStyle(area)
      setAreaWidth(area.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight))
      const next = {
        left: Number(area.scrollLeft > 1),
        right: Number(area.scrollLeft + area.clientWidth < area.scrollWidth - 1),
        above: Number(area.scrollTop > 1),
        below: Number(area.scrollTop + area.clientHeight < area.scrollHeight - 1),
      }
      setMore((current) => (current.left === next.left && current.right === next.right && current.above === next.above && current.below === next.below ? current : next))
    }
    look()
    const observer = new ResizeObserver(look)
    observer.observe(area)
    area.addEventListener('scroll', look)
    return () => {
      observer.disconnect()
      area.removeEventListener('scroll', look)
    }
  }, [widthOf, state.at])

  const layout = widthOf && areaWidth ? layoutDiagram(state, widthOf, areaWidth) : null
  const rows = widthOf ? Math.min(MAX_ROWS, mostRows(widthOf)) : 0
  const height = diagramHeight(rows, pitch) + PAD_Y * 2
  const inset = layout ? Math.max(0, Math.round((areaWidth - layout.width) / 2)) : 0
  const place = (id: string) => {
    const step = layout?.steps.find((item) => item.id === id)
    if (step) return { x: inset + step.x, y: LINE_Y }
    const box = layout?.boxes.find((item) => item.id === id)
    return box ? { x: inset + box.left, y: rowY(box.row, pitch) } : { x: 0, y: 0 }
  }

  useLayoutEffect(() => {
    const area = areaRef.current
    if (!area || !layout) return
    const { x } = place(state.at)
    const box = layout.boxes.find((item) => item.id === state.at)
    area.scrollTo({ left: x + (box ? box.w / 2 : 0) - areaWidth / 2, top: 0 })
  }, [layout, state.at, areaWidth])

  return (
    <div className="pond-fm-diagram" role="group" aria-label="Steps" style={{ flex: `0 999 ${height}px`, minHeight: `min(44%, ${height}px)` }}>
      <div ref={rulerRef} aria-hidden="true" className="pond-fm-ruler">
        {texts.map((text) => <span key={text}>{text}</span>)}
      </div>
        <div
          ref={areaRef}
          className="pond-fm-area"
          style={{ paddingBlock: PAD_Y, ['--fade' as string]: `${FADE}px`, ['--left' as string]: more.left, ['--right' as string]: more.right, ['--above' as string]: more.above, ['--below' as string]: more.below }}
        >
      {layout ? (
          <div className="pond-fm-canvas" style={{ width: Math.max(layout.width, areaWidth), height: diagramHeight(layout.rows, pitch) }}>
            <svg aria-hidden="true" className="pond-fm-lines" width="100%" height="100%">
              {[...layout.links].sort((a, b) => Number(a.on) - Number(b.on)).map((link) => {
                const shape = linkShape(link, place, layout)
                return (
                  <g key={`${link.from} ${link.to}`}>
                    <path d={shape.d} fill="none" stroke={link.on ? '#171a18' : '#c6c9c4'} strokeWidth={link.on ? 1.8 : 1.6} />
                    {shape.arrow ? <path d={shape.arrow} fill={link.on ? '#171a18' : '#c6c9c4'} /> : null}
                  </g>
                )
              })}
            </svg>
            <ol>
              {layout.steps.map((step, index) => {
                const screen = GRAPH.screens[step.id]
                const current = step.id === state.at
                const open = step.id === layout.openId
                const at = layout.route.indexOf(step.id)
                const passed = at >= 0 && at < layout.route.indexOf(state.at)
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      data-demo={`step-${step.id}`}
                      aria-label={`${screen.name}, step ${index + 1} of ${GRAPH.main.length}${screen.next.length ? `, ${screen.next.length} ${screen.next.length === 1 ? 'path' : 'paths'}` : ''}`}
                      aria-current={current ? 'step' : undefined}
                      aria-expanded={screen.next.length ? open : undefined}
                      onClick={() => onPress(step.id)}
                      className="pond-fm-step"
                      style={{ left: place(step.id).x - step.w / 2, width: step.w, height: LINE_Y + DOT / 2 + 4 }}
                    >
                      <span className={`pond-fm-name${open ? ' pond-fm-name--open' : ''}${current || passed ? ' pond-fm-name--on' : ''}`} style={{ height: NAME_H, paddingInline: NAME_PAD }}>
                        {screen.name}
                        {screen.next.length ? (
                          <svg viewBox="0 0 24 24" width={CHEVRON} height={CHEVRON} aria-hidden="true" className={open ? 'pond-fm-chev pond-fm-chev--open' : 'pond-fm-chev'}>
                            <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                      </span>
                      <i className={current ? 'pond-fm-dot pond-fm-dot--on' : passed ? 'pond-fm-dot pond-fm-dot--passed' : 'pond-fm-dot'} style={{ top: LINE_Y - DOT / 2, width: DOT, height: DOT }} />
                    </button>
                    {open ? screen.next.map(({ id }) => layout.boxes.filter((box) => box.pathId === id).map((box) => {
                      const path = GRAPH.paths[box.pathId]
                      const chosen = layout.route.includes(box.id)
                      const solid = box.id === layout.current
                      const pos = place(box.id)
                      return (
                        <button
                          key={box.id}
                          type="button"
                          data-demo={`path-${box.id}`}
                          aria-label={box.parts.label}
                          aria-current={box.id === state.at ? 'step' : undefined}
                          aria-pressed={GRAPH.screens[box.id].isChoice || (path.type === 'alternative' && !box.index) ? chosen : undefined}
                          onClick={() => onPress(box.id)}
                          className={`pond-fm-box${solid ? ' pond-fm-box--on' : ''}${path.type === 'alternative' ? '' : ' pond-fm-box--dash'}`}
                          style={{ left: pos.x, top: pos.y - BOX_H / 2, width: box.w, height: BOX_H, borderColor: chosen ? '#171a18' : path.type === 'alternative' ? '#dcdeda' : '#b4b8b2' }}
                        >
                          <span>{box.parts.label}</span>
                          {box.parts.back ? <span className="pond-fm-backto">↩ {box.parts.back}</span> : null}
                        </button>
                      )
                    })) : null}
                  </li>
                )
              })}
            </ol>
          </div>
      ) : null}
        </div>
    </div>
  )
}

export function FlowModal() {
  const titleId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const cursorRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const copyTimer = useRef(0)
  const takenOver = useRef(false)
  const demoing = useRef(false)
  const inView = useRef(false)
  const playing = useRef(false)
  const playGen = useRef(0)
  const [say, setSay] = useState('')
  const [demoOn, setDemoOn] = useState(false)
  const [tab, setTab] = useState<Tab>('Overview')
  const [route, setRoute] = useState<Route>(startRoute)
  const [nav, setNav] = useState<NavState>(() => navForScreen(GRAPH.start))
  const [docsOpen, setDocsOpen] = useState(true)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [lightbox, setLightbox] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [mark, setMark] = useState<{ left: number; width: number } | null>(null)
  const [slide, setSlide] = useState(false)
  const step = stepById(GRAPH.screens[route.at].shotId)
  const stepIndex = STEPS.indexOf(step)
  const focusId = nav.focus?.id || route.at
  const focusBranch = nav.focus?.kind === 'branch' ? branchById(nav.focus.id) : null
  const interaction = interactionById(focusBranch?.parentInteractionId || (interactionById(focusId) ? focusId : mainStepOf(route.at))) || interactionById(GRAPH.start)!
  const branches = branchesFor(interaction.id)
  const shared = sharedOutcome(branches)
  const canPrev = Boolean(stepRoute(route, -1))
  const canNext = Boolean(stepRoute(route, 1))

  useEffect(() => () => window.clearTimeout(copyTimer.current), [])
  useLayoutEffect(() => {
    const list = tabsRef.current
    const active = list?.querySelector('[aria-selected="true"]')
    if (!list || !active) return undefined
    const place = () => {
      const listBox = list.getBoundingClientRect()
      const box = active.getBoundingClientRect()
      setMark({ left: box.left - listBox.left + list.scrollLeft, width: box.width })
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

  const show = (next: Route, pressed: string | null = null) => {
    const about = routeOf(next.choices).includes(pressed || '') ? pressed! : next.at
    setRoute(next)
    setNav(navForScreen(about))
  }
  const press = (id: string) => {
    show(pressScreen(route, id), id)
    setTab('Walkthrough')
  }
  const move = (direction: number) => {
    const next = stepRoute(route, direction)
    if (!next) return
    show(next)
    setTab('Walkthrough')
  }
  const openStep = (index: number) => {
    const id = NAV.primaryInteractionIds[index]
    if (!id) return
    show(goTo(route, id))
    setTab('Walkthrough')
  }
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(flowCode())
      setCopied(true)
    } catch {
      setCopied(false)
    }
    window.clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(false), 1800)
  }
  const download = async () => {
    const response = await fetch(step.image)
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `discord-change-profile-photo-step-${stepIndex + 1}.png`
    link.click()
    URL.revokeObjectURL(url)
    setMoreOpen(false)
  }
  const reset = () => {
    setRoute(startRoute())
    setNav(navForScreen(GRAPH.start))
    setTab('Overview')
    setDocsOpen(true)
    setSaved(false)
    setCopied(false)
    setMoreOpen(false)
    setLightbox(false)
    setScrolled(false)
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

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const pointFor = (el: Element) => {
      const fitBox = root.getBoundingClientRect()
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
      const visibleW = root.clientWidth
      const visibleH = root.clientHeight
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
    const clickDemo = async (target: string, gen: number, say: string, wait = 1800) => {
      if (playGen.current !== gen || takenOver.current) return false
      if (!inView.current) return false
      await nextFrame()
      if (playGen.current !== gen || takenOver.current) return false
      const el = root.querySelector<HTMLElement>(`[data-demo="${target}"]`)
      if (!el || (el instanceof HTMLButtonElement && el.disabled) || el.getAttribute('aria-disabled') === 'true') return false
      showCaption(say, true)
      const point = pointFor(el)
      placeCursor(point.x, point.y)
      await sleep(900, gen)
      const fresh = root.querySelector<HTMLElement>(`[data-demo="${target}"]`)
      if (!fresh || (fresh instanceof HTMLButtonElement && fresh.disabled) || fresh.getAttribute('aria-disabled') === 'true') return false
      const press = pointFor(fresh)
      placeCursor(press.x, press.y, true)
      await sleep(180, gen)
      fresh.click()
      await nextFrame()
      await nextFrame()
      if (playGen.current !== gen || takenOver.current) return false
      placeCursor(press.x, press.y)
      await sleep(wait, gen)
      return true
    }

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
          root.querySelector<HTMLElement>('[data-demo="reset"]')?.click()
          await nextFrame()
          await nextFrame()
          placeCursor(36, 48)
          showCaption(DEMO_OPEN, true)
          await sleep(2400, gen)
          for (const step of DEMO_STEPS) {
            if (playGen.current !== gen || takenOver.current) return
            if (!inView.current) break
            if (!(await clickDemo(step.target, gen, step.say, step.wait ?? 1600))) continue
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
        inView.current = Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.2)
        if (inView.current) start()
      },
      { threshold: [0.2, 0.45] },
    )
    observer.observe(root)
    return () => {
      observer.disconnect()
      playing.current = false
      playGen.current += 1
      demoing.current = false
    }
  }, [])

  return (
    <div
      className={`pond-fm-fit${demoOn ? ' pond-fm-demo--on' : ''}`}
      ref={rootRef}
      onPointerDown={takeOver}
      onKeyDown={takeOver}
      onWheel={takeOver}
    >
      <div className={`pond-fm${demoOn ? ' pond-fm--demo' : ''}`}>
        <div className={`pond-cm-win${docsOpen ? '' : ' pond-cm-win--solo'}`} role="region" aria-labelledby={docsOpen ? titleId : undefined} aria-label={docsOpen ? undefined : 'Change profile photo'}>
          <div className="pond-cm-chrome">
            <button type="button" aria-expanded={docsOpen} aria-label={docsOpen ? 'Hide panel' : 'Show panel'} onClick={() => setDocsOpen((open) => !open)}>
              <PanelMark open={docsOpen} />
            </button>
            <button type="button" data-demo="reset" aria-label="Close" onClick={reset}>
              <CloseMark />
            </button>
          </div>
          <div className="pond-cm-grid">
            <div className="pond-fm-stage">
              <div className="pond-fm-shot">
                <button type="button" className="pond-fm-open" onClick={() => setLightbox(true)}>
                  <img src={step.image} alt={step.alt} />
                  <span className="pond-fm-full">Full size</span>
                </button>
                <button type="button" data-demo="prev" className="pond-fm-arrow pond-fm-arrow--prev" aria-label="Previous screen" aria-disabled={!canPrev || undefined} onClick={() => canPrev && move(-1)}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                </button>
                <button type="button" data-demo="next" className="pond-fm-arrow pond-fm-arrow--next" aria-label="Next screen" aria-disabled={!canNext || undefined} onClick={() => canNext && move(1)}>
                  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                </button>
              </div>
              <FlowDiagram state={route} onPress={press} />
            </div>
            <div className="pond-cm-docs" aria-hidden={!docsOpen} inert={!docsOpen ? true : undefined}>
              <div className="pond-cm-docs-in">
                <header className="pond-cm-head">
                  <img className="pond-fm-icon" src="media/flows/discord.png" alt="" width={52} height={52} />
                  <div>
                    <h3 id={titleId}>Change profile photo</h3>
                    <span className="pond-cm-stamp">
                      <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" fill="currentColor">
                        <path d="M22 11V3h-7v3H9V3H2v8h7V8h2v10h4v3h7v-8h-7v3h-2V8h2v3zM7 9H4V5h3zm10 6h3v4h-3zm0-10h3v4h-3z" />
                      </svg>
                      Flow
                    </span>
                    <p>Pick an image, crop it, and preview it before it goes live</p>
                  </div>
                </header>
                <div className="pond-cm-acts">
                  <button type="button" className={`pond-cm-copy${copied ? ' pond-cm-copied' : ''}`} onClick={copyCode}>
                    <CopyMark done={copied} />
                    <span key={copied ? 'Copied' : 'Copy code'}>{copied ? 'Copied' : 'Copy code'}</span>
                  </button>
                  <button type="button" className="pond-cm-save" onClick={() => { setMoreOpen(false); setSaved((on) => !on) }}>
                    <SaveRibbon saved={saved} />
                    {saved ? 'Saved' : 'Save'}
                  </button>
                  <div className="pond-cm-more">
                    <button type="button" aria-label="More actions" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((open) => !open)}>
                      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                        <circle cx="5" cy="12" r="1.7" />
                        <circle cx="12" cy="12" r="1.7" />
                        <circle cx="19" cy="12" r="1.7" />
                      </svg>
                    </button>
                    {moreOpen ? (
                      <div className="pond-cm-menu" role="menu" aria-label="More actions">
                        <button type="button" role="menuitem" onClick={() => { navigator.clipboard.writeText('https://screenpond.com/flows/change-profile-photo'); setMoreOpen(false) }}>Copy link</button>
                        <a role="menuitem" href="https://discord.com" target="_blank" rel="noreferrer" onClick={() => setMoreOpen(false)}>Open discord.com</a>
                        <button type="button" role="menuitem" onClick={download}>Download PNG</button>
                      </div>
                    ) : null}
                  </div>
                </div>
                <div className="pond-cm-tabs" role="tablist" ref={tabsRef}>
                  {TABS.map((item) => (
                    <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => { setMoreOpen(false); setTab(item); setScrolled(false); if (bodyRef.current) bodyRef.current.scrollTop = 0 }}>{item}</button>
                  ))}
                  <span className={`pond-cm-tab-line${scrolled ? ' pond-cm-tab-line--on' : ''}`} aria-hidden="true" />
                  <span className={`pond-cm-tab-mark${slide ? ' pond-cm-tab-mark--slide' : ''}`} aria-hidden="true" style={mark ? { left: mark.left, width: mark.width } : { width: 0 }} />
                </div>
                <div className="pond-cm-body" role="tabpanel" ref={bodyRef} onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 0)}>
                  {tab === 'Overview' ? (
                    <>
                      <section className="pond-fm-sec"><h4>Summary</h4><p>From Discord profile customization, start from either Avatar & Decorations or the profile photo, pick Upload / GIF / Recent, crop when needed, then save so the avatar updates.</p></section>
                      <section className="pond-fm-sec"><h4>Starts</h4><p>Starts in Discord User Settings → Profiles → Main Profile. Two entry points: Avatar & Decorations in the side panel, or the camera control on the profile photo.</p></section>
                      <section className="pond-fm-sec"><h4>Ends</h4><p>Ends when the new avatar is applied and saved on the profile preview.</p></section>
                      <section className="pond-fm-sec"><h4>Source</h4><p><a href="https://discord.com" target="_blank" rel="noreferrer">discord.com</a> · Captured 2026-11-30</p></section>
                    </>
                  ) : null}
                  {tab === 'Walkthrough' ? (
                    <article className="pond-fm-walk">
                      <p className="pond-fm-kicker">Interaction {NAV.primaryInteractionIds.indexOf(interaction.id) + 1} of 5</p>
                      <h3>{interaction.title}</h3>
                      <p>{stepById(interaction.stepId).caption}</p>
                      {branches.length ? (
                        <section>
                          <h4>{interaction.id === NAV.rootInteractionId ? 'Entry points' : 'Paths'}</h4>
                          <ul>
                            {branches.map((branch) => {
                              const selected = branch.id === focusBranch?.id || route.choices[interaction.id] === branch.id
                              const outcome = shared ? null : outcomeText(branch)
                              return (
                                <li key={branch.id}>
                                  <button type="button" aria-pressed={selected} className={selected ? 'pond-fm-path pond-fm-path--on' : 'pond-fm-path'} onClick={() => press(branch.id)}>
                                    <b>{branch.name}</b>
                                    {branch.description ? <span>{branch.description}</span> : null}
                                    {outcome ? <small>{branch.outcome === 'continue' ? `→ ${outcome}` : outcome}</small> : null}
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                          {shared ? <p className="pond-fm-shared">{shared}</p> : null}
                        </section>
                      ) : null}
                    </article>
                  ) : null}
                  {tab === 'Components' ? (
                    <div className="pond-fm-comp">
                      <b>Profile picture editor</b>
                      <p>Avatar & Decorations opens a dedicated select-and-crop path before the profile save bar.</p>
                      <div className="pond-fm-used">
                        <span>Used in Steps 1, 2, 3, 4, and 5</span>
                        <div>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button key={n} type="button" onClick={() => openStep(n - 1)}>Step {n}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {tab === 'Suggested flows' ? <p className="pond-fm-empty">No suggested flows yet.</p> : null}
                </div>
              </div>
            </div>
          </div>
        </div>
        {lightbox ? (
          <div className="pond-fm-light" onClick={() => setLightbox(false)}>
            <button type="button" className="pond-fm-arrow pond-fm-arrow--prev" aria-label="Previous interaction" disabled={!canPrev} onClick={(event) => { event.stopPropagation(); move(-1) }}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <img src={step.image} alt={step.alt} onClick={(event) => event.stopPropagation()} />
            <button type="button" className="pond-fm-arrow pond-fm-arrow--next" aria-label="Next interaction" disabled={!canNext} onClick={(event) => { event.stopPropagation(); move(1) }}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
            </button>
            <button type="button" className="pond-fm-light-x" aria-label="Close full size" onClick={() => setLightbox(false)}>
              <CloseMark />
            </button>
          </div>
        ) : null}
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
