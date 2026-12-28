/**
 * The sounds of the site, each synthesized as it plays and small on purpose. A page turning behind its wave
 * (the slide of the landing page, the theme switch): a chord swells quietly as the page gathers, opens softly
 * as the wave lets go, and a few notes of glass go out to the sides with it. The copy wave: `composeCopy`.
 * The bead on its spring: `composeBead`. Nothing else makes a sound.
 */
type Reveal = 'open' | 'light' | 'dark'

/** Hz. `glass` is the order its high notes come in while the wave crosses: up to light, down to dark. */
const SCORE = {
  open: { chord: [146.83, 220, 329.63], glass: [2, 3, 4.5, 6], bright: 2400 },
  light: { chord: [164.81, 246.94, 369.99], glass: [2, 3, 4.5], bright: 2400 },
  dark: { chord: [123.47, 185, 277.18], glass: [4.5, 3, 2], bright: 1500 },
}

let context: AudioContext | undefined
let desk: ReturnType<typeof makeDesk> | undefined

/** Where everything is mixed: a dry way, and a small room of falling noise that grows darker as it fades. */
export function makeDesk(ctx: BaseAudioContext) {
  const out = ctx.createGain()
  out.gain.value = 1.25
  out.connect(ctx.destination)
  const length = Math.round(ctx.sampleRate * 1.6)
  const tail = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = tail.getChannelData(side)
    let held = 0
    for (let i = 0; i < length; i++) {
      const at = i / length
      held += (Math.random() * 2 - 1 - held) * (0.5 * (1 - at) ** 2 + 0.04)
      data[i] = held * (1 - at) ** 3 * Math.min(1, i / 900)
    }
  }
  const room = ctx.createConvolver()
  room.buffer = tail
  const wet = ctx.createGain()
  wet.gain.value = 1.4
  room.connect(wet).connect(out)
  return { ctx, out, room }
}
type Desk = ReturnType<typeof makeDesk>

/** The page gathers. Returns the two ways it can end: the wave lets go, or nothing came of it. */
export function compose({ ctx, out, room }: Desk, kind: Reveal, start: number, gather: number) {
  const { chord, glass, bright } = SCORE[kind]
  const gain = (value = 0) => { const node = ctx.createGain(); node.gain.value = value; return node }
  const pan = (value: number) => { const node = ctx.createStereoPanner(); node.pan.value = value; return node }
  const osc = (type: OscillatorType, frequency: number, from: number) => {
    const node = ctx.createOscillator()
    node.type = type
    node.frequency.value = frequency
    node.start(from)
    return node
  }

  // The chord: pairs of strings a little out of tune, behind a filter that is nearly shut.
  const pad = gain()
  const lid = ctx.createBiquadFilter()
  lid.type = 'lowpass'
  lid.frequency.setValueAtTime(140, start)
  lid.frequency.exponentialRampToValueAtTime(380, start + gather)
  pad.gain.setValueAtTime(0, start)
  pad.gain.linearRampToValueAtTime(0.05, start + gather)
  const strings = chord.flatMap((note, i) => [-1, 1].map((side) => {
    const string = osc('sawtooth', note, start)
    string.detune.value = side * 5
    string.connect(gain(0.5 / (1 + i * 0.4))).connect(pan(side * (0.2 + i * 0.2))).connect(lid)
    return string
  }))
  lid.connect(pad).connect(out)
  pad.connect(gain(0.4)).connect(room)

  const hold = (param: AudioParam, at: number) => { param.cancelAndHoldAtTime ? param.cancelAndHoldAtTime(at) : param.cancelScheduledValues(at) }
  const end = (at: number) => { for (const string of strings) string.stop(at) }

  return {
    cancel(at: number) {
      hold(pad.gain, at)
      pad.gain.setTargetAtTime(0, at, 0.08)
      end(at + 0.6)
    },
    release(at: number) {
      // The filter opens with the wave and closes behind it.
      hold(lid.frequency, at)
      lid.frequency.exponentialRampToValueAtTime(bright, at + 0.18)
      lid.frequency.exponentialRampToValueAtTime(200, at + 1.3)
      hold(pad.gain, at)
      pad.gain.linearRampToValueAtTime(0.11, at + 0.16)
      pad.gain.setTargetAtTime(0, at + 0.2, 0.32)
      end(at + 2.4)

      // Glass, going out from the middle: one struck partial bending another.
      glass.forEach((ratio, i) => {
        const along = i / (glass.length - 1)
        const when = at + 0.04 + along * 0.5
        const note = chord[0]! * 2 * ratio
        const bell = osc('sine', note, when)
        const strike = osc('sine', note * 2.76, when)
        const bend = gain()
        bend.gain.setValueAtTime(note * 0.6, when)
        bend.gain.exponentialRampToValueAtTime(note * 0.01, when + 0.15)
        strike.connect(bend).connect(bell.frequency)
        const voice = gain()
        voice.gain.setValueAtTime(0, when)
        voice.gain.linearRampToValueAtTime(0.05 * (1 - along * 0.4), when + 0.008)
        voice.gain.exponentialRampToValueAtTime(0.0001, when + 0.9)
        bell.stop(when + 1)
        strike.stop(when + 1)
        const place = pan((i % 2 ? 1 : -1) * along * 0.7)
        bell.connect(voice).connect(place).connect(out)
        place.connect(gain(0.8)).connect(room)
      })
    },
  }
}

/** A bar of glass is touched: its note, and two partials that are gone well before it. */
function strikeGlass({ ctx, out, room }: Desk, note: number, when: number, loud: number, ring: number, place: number) {
  const side = ctx.createStereoPanner()
  side.pan.value = place
  const sent = ctx.createGain()
  sent.gain.value = 0.7
  side.connect(out)
  side.connect(sent).connect(room)
  for (const [ratio, share, stay] of [[1, 1, 1], [2.76, 0.32, 0.35], [5.4, 0.12, 0.12]] as const) {
    const tone = ctx.createOscillator()
    tone.frequency.value = note * ratio
    const voice = ctx.createGain()
    voice.gain.setValueAtTime(0, when)
    voice.gain.linearRampToValueAtTime(loud * share, when + 0.004)
    voice.gain.exponentialRampToValueAtTime(0.00005, when + ring * stay)
    tone.connect(voice).connect(side)
    tone.start(when)
    tone.stop(when + ring * stay + 0.02)
  }
}

/** Each copy soon after another starts a little higher, and then begins again. */
const STEPS = [1, 9 / 8, 3 / 2]

/**
 * The command is copied: a fingertip on glass, two notes that answer it, and a breath of air that goes out
 * with the wave. `side`: where it was pressed, -1 to 1. The notes are of the hero's chord.
 */
export function composeCopy({ ctx, out, room }: Desk, start: number, side = 0, step = 0) {
  const strike = (note: number, when: number, loud: number, ring: number, place: number) => strikeGlass({ ctx, out, room }, note, when, loud, ring, place)
  const root = 587.33 * STEPS[step % STEPS.length]!
  strike(root * 2, start, 0.022, 0.16, side * 0.5)
  strike(root, start + 0.05, 0.05, 0.75, side * 0.4)
  strike(root * 1.5, start + 0.15, 0.042, 1.1, -side * 0.4)

  // The air: noise behind a narrow window that opens as the wave leaves and shuts behind it, out to both sides.
  const length = Math.round(ctx.sampleRate * 1.3)
  const noise = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let ear = 0; ear < 2; ear++) {
    const data = noise.getChannelData(ear)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
  }
  const air = ctx.createBufferSource()
  air.buffer = noise
  const pane = ctx.createBiquadFilter()
  pane.type = 'bandpass'
  pane.Q.value = 1.1
  pane.frequency.setValueAtTime(420, start)
  pane.frequency.exponentialRampToValueAtTime(2600, start + 0.32)
  pane.frequency.exponentialRampToValueAtTime(500, start + 1.2)
  const breath = ctx.createGain()
  breath.gain.setValueAtTime(0, start)
  breath.gain.linearRampToValueAtTime(0.03, start + 0.22)
  breath.gain.setTargetAtTime(0, start + 0.26, 0.24)
  air.connect(pane).connect(breath).connect(out)
  const sent = ctx.createGain()
  sent.gain.value = 0.5
  breath.connect(sent).connect(room)
  air.start(start)
}

/** What the bead plays, from its last slow swings to its fastest: the hero's chord, laid out. */
const SWING = [220, 293.66, 329.63, 440]

/**
 * The bead swings. A hum at the edge of hearing comes and goes with its speed, and every whole swing breathes
 * one round note, without a hard beginning: lower and softer from swing to swing, until the bead hangs still.
 */
export function composeBead(desk: Desk, start: number) {
  const { ctx, out, room } = desk
  const voice = ctx.createGain(), sent = ctx.createGain()
  voice.gain.value = 0
  sent.gain.value = 0.8
  const strings = [146.83, 220].flatMap(note => [-3, 3].map((detune) => {
    const string = ctx.createOscillator()
    string.frequency.value = note
    string.detune.value = detune
    string.connect(voice)
    string.start(start)
    return string
  }))
  voice.connect(out)
  voice.connect(sent).connect(room)
  return {
    /** `speed` 0 to 1. */
    move(at: number, speed: number) {
      voice.gain.setTargetAtTime(0.008 * speed, at, 0.16)
    },
    /** It passes the line, on its way up or down. */
    pass(at: number, speed: number, up: boolean) {
      if (!up || speed < 0.06) return
      const tone = ctx.createOscillator(), soft = ctx.createGain()
      tone.frequency.value = SWING[Math.min(SWING.length - 1, Math.floor(speed * 5))]!
      soft.gain.setValueAtTime(0, at)
      soft.gain.setTargetAtTime(0.012 + 0.022 * speed, at, 0.035)
      soft.gain.setTargetAtTime(0, at + 0.14, 0.2)
      tone.connect(soft).connect(out)
      soft.connect(sent)
      tone.start(at)
      tone.stop(at + 1.6)
    },
    end(at: number) {
      voice.gain.cancelScheduledValues(at)
      voice.gain.setTargetAtTime(0, at, 0.12)
      for (const string of strings) string.stop(at + 1)
    },
  }
}

/** Call it in the press that starts a turn: a browser lets a page make sound only from a press on. */
export function wakeSound() {
  try {
    context ??= new AudioContext({ latencyHint: 'interactive' })
    desk ??= makeDesk(context)
    if (context.state !== 'running') void context.resume().catch(() => {})
  } catch {}
}

/** The page starts to gather, for about `gather` seconds. Call what it returns as the wave lets go. */
export function playReveal(kind: Reveal, gather: number) {
  if (!context || !desk || context.state === 'closed') return () => {}
  const ctx = context
  const turn = compose(desk, kind, ctx.currentTime + 0.01, gather)
  // A turn that never comes must not leave the chord hanging.
  const late = window.setTimeout(() => turn.cancel(ctx.currentTime), 12_000)
  return () => {
    clearTimeout(late)
    turn.release(ctx.currentTime + 0.01)
  }
}

let copies = 0, last = -Infinity
/** The copy wave leaves the button. `side`: where it was pressed, -1 to 1. */
export function playCopy(side = 0) {
  if (!context || !desk || context.state === 'closed') return
  const now = context.currentTime
  copies = now - last < 2.5 ? copies + 1 : 0
  last = now
  composeCopy(desk, now + 0.01, side, copies)
}

/** The bead was touched. Call `move` with every frame of its swing, and `end` once it rests. */
export function playBead() {
  if (!context || !desk || context.state === 'closed') return
  const ctx = context, bead = composeBead(desk, ctx.currentTime)
  return {
    move: (speed: number) => bead.move(ctx.currentTime, speed),
    pass: (speed: number, up: boolean) => bead.pass(ctx.currentTime + 0.005, speed, up),
    end: () => bead.end(ctx.currentTime),
  }
}
