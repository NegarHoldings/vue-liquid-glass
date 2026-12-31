// Interface strings.
export const UI = {
  "en": {
    "nav": {
      "github": { vue: "Vue and Nuxt · GitHub", svelte: "Svelte and SvelteKit · GitHub" },
      "docs": "Docs",
      "components": "Components",
      "stars": "stars",
      "skip": "Skip to content",
      "menu": "Menu",
      "close": "Close",
      "primary": "Primary",
      "whatsNew": "What's new",
      "llms": "Plain text for language models", start: 'Get started', installation: 'Installation', hints: { introduction: 'What it is and how it works', installation: 'With the CLI, or by hand', layout: 'Rules for a screen of glass', ai: 'The docs as plain text' }
    },
    "theme": {
      "label": "Toggle theme",
      "light": "Light",
      "dark": "Dark"
    },
    "code": {
      "copy": "Copy",
      "copied": "Copied",
      "preview": "Preview",
      "code": "Code",
      "packageManager": "Package manager",
      "example": "Example"
    },
    "tempo": {
      "label": "Speed",
      "default": "Default",
      "quick": "Quick",
      "quickHint": "Emil Kowalski's timings: in by 250 ms, out by 200"
    },
    "docs": {
      "pagination": "Previous and next page",
      "onThisPage": "On this page",
      "install": "Installation",
      "manualLink": "Or copy the files by hand",
      "noDeps": "No dependencies",
      "copyPage": "Copy page",
      "copied": "Copied",
      "source": "Source",
      "prev": "Previous",
      "next": "Next",
      "prop": "Prop",
      "type": "Type",
      "default": "Default",
      "use": "Use it for",
      "avoid": "Not for",
      "open": "Open",
      "whatsNewHere": "Latest change",
      "allChanges": "All changes",
      "badgeNew": "New",
      "badgeUpdated": "Updated",
      "backToTop": "Back to top",
      "resources": "Resources",
      "frameworks": "Framework",
      "original": "The original", forFramework: "For {name}"
    },
    "hero": {
      "subtitle": {
        vue: "Liquid glass components with real refraction, made for Vue. Copy the source and make it yours.",
        svelte: "Liquid glass components with real refraction, made for Svelte. Copy the source and make it yours."
      },
      "slide": "Slide to explore",
      "opening": "Opening"
    },
    "set": {
      "title": "The glass museum.",
      "aside": "Please touch.",
      "label": "Every component",
      "all": "Browse all"
    },
    "facts": {
      "title": "Built to stay out of your way",
      "keyboard": { "title": "It knows the keyboard.", "body": "Keyboard, focus, forms and ARIA come from UI SDK. You write none of it." },
      "rest": { "title": "It rests when you do.", "body": "Everything shares one renderer. Flick the bead and see it stop." },
      "css": { "title": "It is never a blank box.", "body": "Without WebGL2, every component keeps a plain CSS look." }
    },
    "install": {
      "title": "Ready when you are.",
      "done": "See you in there.",
      "paste": "Now ask {agent}.",
      "copy": "Copy",
      "copied": "Copied",
      "prompt": "Add Liquid Glass from llms.txt",
      "by": "Install with",
      "needs": { vue: "Vue 3.5+ and Tailwind CSS v4", svelte: "Svelte 5.33+ and Tailwind CSS v4" },
      "other": "Other ways to install",
      "agents": "For AI agents"
    },
    "changelog": {
      "title": "Changelog",
      "description": "Every version of Liquid Glass UI and the patch releases under it: what is new, what got better, what was fixed.",
      "latest": "Latest",
      "all": "All",
      "filters": "Filter changes",
      "clear": "Clear filters",
      "component": "Component",
      "everyComponent": "Any component",
      "none": "No changes match these filters.",
      "changes": "changes",
      "of": "of",
      "releases": { "one": "1 release", "many": "{n} releases" },
      "patches": { "one": "1 patch release", "many": "{n} patch releases" },
      "upTo": "up to",
      "kinds": { "new": "New", "improved": "Improved", "fixed": "Fixed" }
    },
    "footer": {
      about: {
        vue: "Open-source glass buttons, cards, tabs and menus for Vue 3 and Nuxt.",
        svelte: "Open-source glass buttons, cards, tabs and menus for Svelte 5 and SvelteKit."
      },
      "start": "Get started"
    },
    "notFound": {
      "title": "Page not found",
      "body": "The page you are looking for does not exist.",
      "home": "Back to home"
    }
  }
} as const
