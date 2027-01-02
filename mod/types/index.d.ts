export type Phase = 'idle' | 'routing' | 'error'

export type Routed = {
  tier: number
  model: string
  confidence: number
  /** P(tier 1..4), from the router. */
  tier_probs?: number[]
  /** Field name -> expected score, 1.0 to 5.0. */
  fields?: Record<string, number>
}

/** The router getting ready: importing, downloading or loading the model. */
export type Load = {
  text: string
  /** 0 to 1; absent when the router doesn't say (toben before 0.2.2, including PyPI 2.1.0). */
  progress?: number
  /** Whole seconds since the router was started. */
  seconds: number
}

export type Card = {
  /** Auto: route every prompt sent. */
  enabled: boolean
  phase: Phase
  /** A short line on the card: progress or an error. */
  note: string
  last: Routed | null
  /** Set while the router starts: the card draws a progress bar. */
  load?: Load | null
  /** The card shows the last route's details. */
  expanded?: boolean
}

declare module 'claude-code' {
  interface PluginState {
    toben: { card: Card }
  }
}
