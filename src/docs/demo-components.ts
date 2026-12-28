import { defineAsyncComponent, type Component } from 'vue'

/** The live examples, each loaded when it is first shown. */
const modules = import.meta.glob<{ default: Component }>('./demos/*.vue')
export const components: Record<string, Component> = Object.fromEntries(Object.entries(modules).map(([path, load]) => [
  path.slice('./demos/'.length, -'.vue'.length), defineAsyncComponent(load),
]))
