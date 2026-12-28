import { ref, watchPostEffect } from 'vue'
import type { GlassViewHandle, GlassViewSpec } from './runtime'

/**
 * Keep the animation outside Vue's render cycle. Only changes to the spec wake a resting view.
 *
 * `ready`: the glass draws. Until then, without WebGL2, and while its context is lost, the control
 * hides its canvas and shows a plain CSS look in its place.
 */
export function useGlassCanvas(spec: () => GlassViewSpec) {
  const canvasRef = ref<HTMLCanvasElement | null>(null)
  const ready = ref(false)
  let handle: GlassViewHandle | undefined

  watchPostEffect(cleanup => {
    const canvas = canvasRef.value
    if (!canvas) return
    let disposed = false
    let gone = false
    cleanup(() => {
      disposed = true
      handle?.dispose()
      handle = undefined
      ready.value = false
    })
    // The renderer loads lazily: it is the control's own chunk, fetched when one is on the page.
    import('./runtime').then(async ({ getGlassRuntime }) => {
      const runtime = await getGlassRuntime(spec())
      if (disposed) return
      const view = await runtime.createView(canvas, spec, next => {
        gone = next
        if (!disposed) ready.value = !gone
      })
      if (disposed) return view.dispose()
      handle = view
      ready.value = !gone
    }).catch(error => {
      // (Where there is no WebGL for it, the CSS look is what is meant to be there.)
      if (error?.message !== 'WebGL2 is not available') console.warn('Liquid glass renderer unavailable', error)
      if (!disposed) ready.value = false
    })
  })
  const invalidate = () => handle?.invalidate()
  watchPostEffect(() => { spec(); invalidate() })
  return { canvasRef, ready, invalidate }
}
