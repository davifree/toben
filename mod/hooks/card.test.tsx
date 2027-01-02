import { expect, mock, test } from 'claude-code/testing'

const ABOVE = {
  plugin: 'toben',
  component: 'AbovePrompt',
  requestId: 'above',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 12,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('the card has Route and Auto buttons, on both surfaces', async ($, on) => {
  // No router in the test: starting it fails, which the card shows as an error.
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  on('process.open', () => {
    throw new Error('no router in tests')
  })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...ABOVE, requestId: `above-${surface}`, surface })
    expect(await ui.find({ type: 'Text', text: /then (press )?Route/ })).toBeDefined() // the card state carries over between surfaces

    await ui.press({ plugin: 'toben', key: 'toggle' })
    expect(await ui.find({ type: 'Text', text: /Auto routes|routing|could not start/ })).toBeDefined()

    await ui.press({ plugin: 'toben', key: 'toggle' })
    // Route with an empty prompt box asks for a prompt first.
    await ui.press({ plugin: 'toben', key: 'route' })
    expect(await ui.find({ type: 'Text', text: /Type a prompt first/ })).toBeDefined()
    await ui.unmount()
  }
})

test('after a route, Details expands the card with tier chances and scores', async ($, on) => {
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  // A tiny state store standing in for the engine's, seeded with a finished route.
  let stored: any = {
    enabled: false,
    phase: 'idle',
    note: '',
    last: {
      tier: 1,
      model: 'haiku',
      confidence: 0.96,
      tier_probs: [0.96, 0.04, 0, 0],
      fields: { scope: 1.2, risk: 1.1, difficulty: 1.4 },
    },
  }
  let version = 1
  on('state.get', () => ({ value: { value: stored, version } }))
  on('state.set', (_: any, e: any) => {
    stored = e.value
    version += 1
    return { value: { isSet: true as const, version } }
  })
  const ui = await $.ui.mount({ ...ABOVE, requestId: 'above-details', surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /^tier 1$/ })).toBeUndefined()
  await ui.press({ plugin: 'toben', key: 'details' })
  await ui.redraw() // the stand-in store above does not signal a redraw itself
  expect(await ui.find({ type: 'Text', text: /^tier 1$/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /96%/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /scope/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /^1\.2$/ })).toBeDefined()
  // Every column fits the card: at 80 columns, the tiers and one column of scores.
  const columns = (await ui.findAll({ type: 'Box' })).filter((b: any) => String(b.key ?? '').match(/^c\d$/))
  expect(columns.length).toBe(2)
  // Hide collapses it again.
  await ui.press({ plugin: 'toben', key: 'details' })
  await ui.redraw()
  expect(await ui.find({ type: 'Text', text: /^tier 1$/ })).toBeUndefined()
  await ui.unmount()
})

test('a new session draws the card before its first message', async ($, on) => {
  // Before the first turn the session's model may not be known yet.
  on('session.model', () => {
    throw new Error('no model before the first turn')
  })
  const ui = await $.ui.mount({ ...ABOVE, requestId: 'above-new', surface: 'desktop' })
  expect(await ui.find({ type: 'Button', label: 'Route' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /then Route/ })).toBeDefined()
  await ui.unmount()
})

// A stand-in router: the test sends its lines; reads wait for the next one.
function fakeRouter(on: any) {
  const lines: string[] = []
  let wake: null | (() => void) = null
  on('process.open', () => ({ value: { token: 'child-1' } }))
  on('process.send', (_: any, e: any) => {
    const { id } = JSON.parse(e.text)
    say({ id, ok: true, result: { tier: 1, model: 'haiku', confidence: 0.96 } })
    return { value: undefined }
  })
  on('process.read', async () => {
    while (!lines.length) await new Promise<void>(resolve => (wake = resolve))
    return { value: { stream: 'stdout', text: lines.shift()! } }
  })
  function say(msg: object) {
    lines.push(JSON.stringify(msg) + '\n')
    wake?.()
  }
  return { say }
}

test('the first Route shows a progress bar while the model loads, then can route', async ($, on) => {
  const clock = mock.clock(on)
  on('prompt.read', () => ({ value: { text: 'fix the typo', cursor: 0 } }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  const router = fakeRouter(on)
  const ui = await $.ui.mount({ ...ABOVE, requestId: 'above-load', surface: 'desktop' })
  expect(await ui.find({ key: 'load' })).toBeUndefined()

  const press = ui.press({ plugin: 'toben', key: 'route' })
  await clock.settle()
  // A router that reports no figure (toben before 0.2.2, including PyPI 2.1.0) still gets a bar that counts up.
  router.say({ event: 'status', text: 'loading the model' })
  await clock.advance(2000)
  expect(await ui.find({ key: 'load', text: /loading the model.*2s/ })).toBeDefined()
  expect(await ui.find({ key: 'load', text: /%/ })).toBeUndefined()

  router.say({ event: 'status', text: 'loading the model', progress: 0.4 })
  await clock.advance(1000)
  expect(await ui.find({ key: 'load', text: /40% · 3s/ })).toBeDefined()

  // The press gives up after 8 s; the bar stays until the router is ready.
  await clock.advance(6000)
  await press
  expect(await ui.find({ key: 'load' })).toBeDefined()
  router.say({ event: 'ready' })
  await clock.advance(1000)
  expect(await ui.find({ key: 'load' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /router ready, press Route/ })).toBeDefined()

  // Pressing Route again works, with no bar this time.
  await ui.press({ plugin: 'toben', key: 'route' })
  await clock.settle()
  expect(await ui.find({ type: 'Text', text: /routed to haiku/ })).toBeDefined()
  expect(await ui.find({ key: 'load' })).toBeUndefined()
  await ui.unmount()
})

test('a load that fails replaces the bar with the error', async ($, on) => {
  const clock = mock.clock(on)
  on('prompt.read', () => ({ value: { text: 'fix the typo', cursor: 0 } }))
  on('session.model', () => ({ value: 'claude-opus-5-5' }))
  const router = fakeRouter(on)
  const ui = await $.ui.mount({ ...ABOVE, requestId: 'above-fail', surface: 'desktop' })
  const press = ui.press({ plugin: 'toben', key: 'route' })
  await clock.advance(9000)
  await press
  expect(await ui.find({ key: 'load' })).toBeDefined()
  router.say({ event: 'fatal', text: 'no disk space' })
  await clock.advance(1000)
  expect(await ui.find({ key: 'load' })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: /no disk space/ })).toBeDefined()
  await ui.unmount()
})
