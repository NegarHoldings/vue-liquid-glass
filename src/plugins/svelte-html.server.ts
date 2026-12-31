import html from '../../.svelte-docs/html.json'

/** The Svelte examples as HTML, for the pages the server writes. */
export default defineNuxtPlugin(() => ({ provide: { svelteHtml: (id: string) => (html as Record<string, string>)[id] } }))
