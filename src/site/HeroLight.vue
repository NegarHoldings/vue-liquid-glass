<script setup lang="ts">
import { goLite, lite } from './lite'

/** The light behind the hero: the lit edge of a great glass ball, seen through fluted glass. */
const canvas = ref<HTMLCanvasElement>()

// A refresh starts from the light as it was: its last picture stands in until the canvas draws again.
const KEPT = 'liquid-glass-hero'
/** How long it takes to rise, in ms. */
const RISE = 2300
if (import.meta.server) useHead({ script: [{ innerHTML: `try{var k=JSON.parse(sessionStorage.getItem('${KEPT}'));if(k&&k.theme===document.documentElement.dataset.theme)document.documentElement.style.setProperty('--hero-light','url('+k.picture+')')}catch(e){}` }] })

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`
const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size, lean;
uniform float ratio, dark, time, rise;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

// The edge of the ball at q, red bent least and blue most. \`d\` comes back as the distance to it.
vec3 horizon(vec2 q, float wide, out float d) {
  float drop = .2 * pow(min(1., wide / .8), .75), r = (wide * wide + drop * drop) / (2. * drop);
  float top = mix(-.42, -.295, rise);
  d = length(q - vec2(0., top - r)) - r;
  float x = q.x / wide, side = x - lean.x * .22 - .05 * sin(time * .23);
  float reach = exp(-pow(abs(side) / mix(.12, .8, rise), 2.4));
  vec3 l;
  for (int i = 0; i < 3; i++) {
    float e = d + (float(i) - 1.) * .0045 * (.4 + abs(x) * .7) * mix(.4, 1., dark) * min(1., .45 + wide * .7);
    float w = .0078;
    float line = exp(-e * e / (w * w)) * 1.3;
    float glow = e > 0. ? exp(-e / .045) * .42 + exp(-e / .17) * .2 : exp(e / .05) * .55 + exp(e / .012) * .4;
    l[i] = (line + glow) * reach;
  }
  vec3 tint = mix(vec3(1., .72, .45), vec3(.45, .7, 1.), smoothstep(-.6, .6, side));
  return l * mix(tint, vec3(1.), exp(-pow(side / .27, 2.)) * .75) * rise;
}

void main() {
  vec2 p = (gl_FragCoord.xy - .5 * size) / size.y;
  float wide = .5 * size.x / size.y, d;
  // Each flute is a rounded rod: it shows what is behind it squeezed, and turned over at its edges.
  float n = max(9., floor(size.x / ratio / 64.)), f = fract((p.x / wide * .5 + .5) * n) - .5;
  float bend = f * abs(f) * .8 * min(1., wide / .8);
  float edge = smoothstep(.4, .5, abs(f)), shine = exp(-pow((f + .3) / .05, 2.)) * .3;
  vec3 l = horizon(p + vec2(bend, 0.), wide, d) * (1. - .35 * edge + shine), c;

  if (dark > .5) c = vec3(8., 9., 10.) / 255. * (d < 0. ? mix(.35, 1., exp(d / .3)) : 1.) + l;
  else {
    float m = max(l.r, max(l.g, l.b));
    vec3 hue = l / max(m, .001);
    c = mix(vec3(251., 251., 252.) / 255., hue * .42 + .6, clamp(m * .95, 0., 1.));
    c = mix(c, hue * hue * .62 + .3, exp(-pow(d / .0085, 2.)) * min(m, 1.) * .9);
    c -= edge * .05 * smoothstep(.22, -.42, p.y) * rise;
  }
  color = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
}`

/** A weak device runs no shader for it: it has a picture of the risen light, which the style below shows from the first paint on. It is drawn here too, as glass reads what is behind it from the canvas. */
function picture(el: HTMLCanvasElement) {
  const root = document.documentElement, g = el.getContext('2d')
  const show = async () => {
    const url = getComputedStyle(el).backgroundImage.match(/url\("?(.*?)"?\)/)?.[1]
    if (!g || !url) return
    const it = new Image()
    it.src = url
    await it.decode().catch(() => {})
    if (!it.naturalWidth) return
    el.width = it.naturalWidth
    el.height = it.naturalHeight
    g.drawImage(it, 0, 0)
  }
  const themed = new MutationObserver(show)
  themed.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  stop = () => themed.disconnect()
  void show()
}
let stop: (() => void) | undefined
onBeforeUnmount(() => stop?.())

onMounted(() => {
  const el = canvas.value!
  if (lite()) return picture(el)
  // Kept after each frame, as the slide's glass reads what is behind it from here.
  const how: WebGLContextAttributes = { alpha: false, antialias: false, preserveDrawingBuffer: true }
  let gl = el.getContext('webgl2', { ...how, failIfMajorPerformanceCaveat: true }) as WebGL2RenderingContext | null
  // Without a graphics chip to draw it, one frame is all there is: the light has risen already.
  const slow = !gl
  if (!gl) { goLite(); gl = el.getContext('webgl2', how) as WebGL2RenderingContext | null }
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return console.error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { size: at('size'), lean: at('lean'), ratio: at('ratio'), dark: at('dark'), time: at('time'), rise: at('rise') }

  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  let kept: { time: number, x: number, y: number } | null = null
  try { kept = JSON.parse(sessionStorage.getItem(KEPT)!) } catch {}
  const start = performance.now() - (root.dataset.entered === undefined ? 0 : kept?.time ?? 4000)
  const lean = { x: kept?.x ?? 0, y: kept?.y ?? 0 }
  const aim = { ...lean }
  let frame = 0
  let seen = true

  const draw = (now = performance.now()) => {
    const t = still.matches ? 0 : Math.max(0, now - start) / 1000
    lean.x += (aim.x - lean.x) * 0.04
    lean.y += (aim.y - lean.y) * 0.04
    gl.uniform2f(u.size, el.width, el.height)
    gl.uniform2f(u.lean, lean.x, lean.y)
    gl.uniform1f(u.ratio, el.width / (el.clientWidth || 1))
    gl.uniform1f(u.dark, root.dataset.theme === 'dark' ? 1 : 0)
    gl.uniform1f(u.time, t)
    gl.uniform1f(u.rise, still.matches || lite() ? 1 : 1 - (1 - Math.min(1, t / 2.2)) ** 4)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  /** Late frames while the light rises: the page is too much for this device. */
  let last = 0
  const gaps: number[] = []
  const judge = (now: number) => {
    if (last && !document.hidden) gaps.push(now - last)
    last = now
    if (gaps.length < 40) return
    if (gaps.sort((a, b) => a - b)[20]! > 24) { goLite(); size() }
    gaps.length = 0
  }
  let drawn = 0
  const loop = (now: number) => {
    const risen = now - start > RISE
    // It has risen: a weak device keeps that picture, the others go on with the slow drift, at half the frames unless the pointer leans it.
    if (risen && lite()) return draw(now)
    if (!lite()) judge(now)
    const leans = Math.abs(aim.x - lean.x) + Math.abs(aim.y - lean.y) > 0.002
    if (!risen || leans || now - drawn > 30) { draw(now); drawn = now }
    frame = requestAnimationFrame(loop)
  }
  const run = () => {
    cancelAnimationFrame(frame)
    last = 0
    // (A weak device draws one picture of it, and the page fades that in.)
    if (seen && !still.matches && !lite()) frame = requestAnimationFrame(loop)
    else draw()
  }
  const point = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    aim.x = e.clientX / innerWidth * 2 - 1
    aim.y = 1 - e.clientY / innerHeight * 2
  }
  const keep = () => {
    const small = document.createElement('canvas')
    small.width = Math.min(960, el.width)
    small.height = Math.round(small.width * el.height / el.width)
    small.getContext('2d')!.drawImage(el, 0, 0, small.width, small.height)
    const time = Math.max(4000, performance.now() - start)
    try { sessionStorage.setItem(KEPT, JSON.stringify({ theme: root.dataset.theme, time, ...lean, picture: small.toDataURL('image/jpeg', 0.85) })) } catch {}
  }
  const size = () => {
    const ratio = Math.min(devicePixelRatio, slow ? 0.5 : lite() ? 1 : 1.5)
    el.width = Math.round(el.clientWidth * ratio)
    el.height = Math.round(el.clientHeight * ratio)
    gl.viewport(0, 0, el.width, el.height)
    draw()
  }
  const resized = new ResizeObserver(size)
  // (A last strip of it under the next section is not worth a frame.)
  const visible = new IntersectionObserver(all => { seen = all.at(-1)!.intersectionRatio > 0.1; run() }, { threshold: [0, 0.1] })
  // At once, so a theme turn takes its picture of the page with the new light in it.
  const themed = new MutationObserver(() => draw())
  resized.observe(el)
  visible.observe(el)
  themed.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  still.addEventListener('change', run)
  addEventListener('pointermove', point, { passive: true })
  addEventListener('pagehide', keep)
  onBeforeUnmount(() => {
    cancelAnimationFrame(frame)
    resized.disconnect()
    visible.disconnect()
    themed.disconnect()
    still.removeEventListener('change', run)
    removeEventListener('pointermove', point)
    removeEventListener('pagehide', keep)
    root.style.removeProperty('--hero-light')
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  })
})
</script>

<template><canvas ref="canvas" aria-hidden="true" class="hero-light pointer-events-none absolute inset-0 size-full bg-(image:--hero-light) bg-size-[100%_100%]" /></template>

<style>
[data-lite] .hero-light { background-image: url(/hero/wide-light.webp) }
[data-lite][data-theme=dark] .hero-light { background-image: url(/hero/wide-dark.webp) }
@media (max-aspect-ratio: 1) {
  [data-lite] .hero-light { background-image: url(/hero/tall-light.webp) }
  [data-lite][data-theme=dark] .hero-light { background-image: url(/hero/tall-dark.webp) }
}
/* A weak device does not draw the light as it rises: its one picture comes up as a layer, which costs a frame nothing. */
[data-lite]:not([data-entered]) .hero-light { animation: hero-light 1.1s ease-out both }
@keyframes hero-light { from { opacity: 0; transform: translateY(6%) } }
@media (prefers-reduced-motion: reduce) { .hero-light { animation: none !important } }
</style>
