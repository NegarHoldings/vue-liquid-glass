import { components } from './demo-components'

// The code tab and Markdown both show the same .vue file that renders the preview.
const sources = import.meta.glob<string>('./demos/*.vue', { query: '?raw', import: 'default', eager: true })
export const demos = Object.fromEntries(Object.entries(components).map(([id, component]) => [
  id, { component, source: sources[`./demos/${id}.vue`]!.trimEnd() },
]))
