<script setup lang="ts">
import { lite } from './lite'

/**
 * The rings round the install button. `send` lets a wave of glass out of it: a front that begins where
 * the button was pressed, bends every ring it passes like a lens and splits its colours. Between
 * waves nothing is drawn. Without WebGL2 the plain rings of the page stay.
 */
const props = defineProps<{ pill?: HTMLElement }>()
const canvas = ref<HTMLCanvasElement>(), ready = ref(false)
const LIFE = 2100
let start: ((x?: number, y?: number) => void) | undefined
/** Made on a weak device by the first press, elsewhere as the section comes near. Until then the page's own rings are there. */
let make: (() => void) | undefined
defineExpose({ send: (x?: number, y?: number) => { make?.(); start?.(x, y) }, ready })

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`
const FRAGMENT = `#version 300 es
precision highp float;
out vec4 color;
uniform vec2 size;
uniform float ratio, dark;
uniform vec4 pill;
uniform vec3 waves[3], paper, ink;

float box(vec2 p, vec4 b, float r) {
  vec2 q = abs(p - b.xy) - b.zw + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
// How much of a ring lies here, \`d\` from the button. A bent ring keeps its thickness.
float ring(float d, float wide) {
  float n = clamp(floor((d - 24.) / 40. + .5), 0., 11.);
  float bend = max(length(vec2(dFdx(d), dFdy(d))) * ratio, .25);
  return clamp((wide - abs(d - 24. - n * 40.) / bend) * ratio + .5, 0., 1.) * (1. - n / 15.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio;
  float d = box(p, pill, pill.w), shift = 0., lit = 0., sheet = 0., crest = 0.;
  for (int i = 0; i < 3; i++) {
    float t = waves[i].z;
    if (t < 0.) continue;
    float far = 720. * (1. - exp(-1.45 * t));
    float x = d - far;
    // It lights up where the button was pressed, and is round it a moment later.
    float life = smoothstep(0., .14, t - distance(p, waves[i].xy) / 3600.) * (1. - smoothstep(260., 640., far));
    float near = exp(-x * x / 5200.);
    shift += x * .62 * near * life;
    lit += near * life;
    sheet += (x < 0. ? exp(x / 90.) : exp(-x * x / 300.)) * life;
    crest += exp(-x * x / 5.) * life;
  }
  float wide = .5 + .55 * min(lit, 1.);
  vec3 l = vec3(ring(d + shift * .72, wide), ring(d + shift, wide), ring(d + shift * 1.28, wide));
  l *= step(0., d) * (1. - smoothstep(190., 470., d));
  float side = smoothstep(-.7, .7, (p.x - pill.x) / pill.z);
  vec3 glow = mix(vec3(1., .56, .24), vec3(.2, .55, 1.), side);
  if (dark > .5) glow = mix(glow, vec3(1.), .25);
  lit = min(lit, 1.);
  vec3 c = mix(paper, mix(ink, glow, lit), l * mix(.15, .95, lit));
  c = mix(c, glow, step(0., d) * min(1., sheet * mix(.13, .17, dark) + crest * .4));
  // Only what differs from the page is drawn, so the canvas has no edge.
  vec3 off = c - paper, room = mix(paper, 1. - paper, step(0., off));
  float a = clamp(max(max(abs(off.r) / max(room.r, .001), abs(off.g) / max(room.g, .001)), abs(off.b) / max(room.b, .001)), 0., 1.);
  color = vec4(paper * a + off, a);
}`

onMounted(() => {
  const near = new IntersectionObserver(all => { if (!lite() && all.at(-1)!.isIntersecting) make?.() })
  make = () => { make = undefined; near.disconnect(); clear = draws() ?? undefined }
  near.observe(canvas.value!)
  let clear: (() => void) | undefined
  onBeforeUnmount(() => { make = undefined; near.disconnect(); clear?.() })
})
function draws(): (() => void) | undefined {
  const el = canvas.value!
  const gl = el.getContext('webgl2', { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true })
  if (!gl) return undefined
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(shader)); return undefined }
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(program)); return undefined }
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const u = { size: at('size'), ratio: at('ratio'), dark: at('dark'), pill: at('pill'), waves: at('waves'), paper: at('paper'), ink: at('ink') }
  const root = document.documentElement
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  const rgb = (name: string) => {
    probe.fillStyle = getComputedStyle(root).getPropertyValue(name)
    probe.fillRect(0, 0, 1, 1)
    return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)].map(v => v / 255) as [number, number, number]
  }
  let ratio = 1, id = 0, waves: { x: number, y: number, at: number }[] = []
  /** The middle of an element and half its size, on the canvas. */
  const place = (e: HTMLElement) => {
    const a = e.getBoundingClientRect(), b = el.getBoundingClientRect()
    return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width / 2, a.height / 2]
  }
  const paint = () => {
    gl.uniform3fv(u.paper, rgb('--background'))
    gl.uniform3fv(u.ink, rgb('--foreground'))
    gl.uniform1f(u.dark, root.dataset.theme === 'dark' ? 1 : 0)
  }
  const draw = () => {
    const now = performance.now()
    waves = waves.filter(w => now - w.at < LIFE)
    const list = new Float32Array(9).fill(-1)
    waves.forEach((w, i) => list.set([w.x, w.y, (now - w.at) / 1000], i * 3))
    gl.uniform3fv(u.waves, list)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const loop = () => {
    draw()
    id = waves.length ? requestAnimationFrame(loop) : 0
  }
  const wake = () => { if (!id) id = requestAnimationFrame(loop) }
  start = (x, y) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const b = el.getBoundingClientRect(), m = place(props.pill!)
    waves = [...waves.slice(-2), { x: x === undefined ? m[0]! : x - b.left, y: y === undefined ? m[1]! : y - b.top, at: performance.now() }]
    wake()
  }
  const resized = new ResizeObserver(() => {
    ratio = Math.min(devicePixelRatio, lite() ? 1 : 2)
    const w = Math.round(el.clientWidth * ratio), h = Math.round(el.clientHeight * ratio)
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; gl.viewport(0, 0, w, h) }
    gl.uniform2f(u.size, w / ratio, h / ratio)
    gl.uniform1f(u.ratio, ratio)
    gl.uniform4fv(u.pill, place(props.pill!))
    draw()
    ready.value = true
  })
  paint()
  resized.observe(el)
  const themed = new MutationObserver(() => { paint(); draw() })
  themed.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  return () => {
    cancelAnimationFrame(id)
    resized.disconnect()
    themed.disconnect()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
</script>

<template><canvas ref="canvas" aria-hidden="true" class="spill pointer-events-none absolute -z-10 w-full" /></template>

<style scoped>
/* Past the section, above and below: what comes near the end of it fades instead of being cut. */
.spill { inset: -340px 0; height: calc(100% + 680px); mask-image: linear-gradient(transparent, #000 260px, #000 calc(100% - 260px), transparent) }
</style>
