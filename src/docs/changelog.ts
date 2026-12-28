import type { L } from '../site/i18n'

export const KINDS = ['new', 'improved', 'fixed'] as const
export type Kind = (typeof KINDS)[number]
/** `page` is the component it is about, `also` others it changed, `vue` a change only this library has. */
export type Change = L & { kind?: Kind; page?: string; also?: string[]; vue?: boolean }
export type Release = { version: string; date?: string; title?: L; changes: Change[] }

// From 4.0.8 on the versions are this library's own. Those from 1.0 to 4.0.7 are Liquid Glass UI's (React), the 0.1 ones are from before it followed them.
export const releases: Release[] = [
  {
    version: '4.0.10',
    date: '2026-12-28',
    title: { en: "Real glass again on phones that had lost it." },
    changes: [
      { kind: 'improved', vue: true,
        en: "Phones and small computers whose browser cannot compile shaders in the background draw real glass again, with one small shader: it is there in about a tenth of a second on a Galaxy A54, where the full one took two. It bends, frosts and melts as before; the rim mirrors nothing there, and Slider, Switch and Checkbox keep their CSS look." },
      { kind: 'improved', vue: true,
        en: "`setGlassRenderer('webgl')` asks for the full shader everywhere, `'css'` for the plain look." },
    ],
  },
  {
    version: '4.0.9',
    date: '2026-12-28',
    title: { en: "As smooth as a plain page on phones." },
    changes: [
      { kind: 'fixed', vue: true,
        en: "On phones and small computers whose browser cannot compile shaders in the background, every component has its plain CSS look. Each shader stopped the whole screen there, for up to three seconds on a Galaxy A54." },
      { kind: 'new', vue: true,
        en: "`setGlassRenderer` decides what draws the glass: `auto`, `webgl` or `css`. Call it before the first glass is on the page." },
      { kind: 'improved', vue: true,
        en: "On other phones no glass is drawn while the page scrolls: it moves along as it is, and goes on once the scroll has ended." },
    ],
  },
  {
    version: '4.0.8',
    date: '2026-12-28',
    title: { en: "Lighter on phones and small computers." },
    changes: [
      { kind: 'improved', vue: true,
        en: "Where a browser cannot compile shaders beside the page, only the parts the glass on the page needs are made. All of them were made at once, and the page could stand still meanwhile." },
      { kind: 'improved', vue: true,
        en: "Where frames keep coming late while glass moves, it is drawn at fewer pixels from then on. A browser that has no graphics chip to draw WebGL with shows the plain CSS look." },
      { kind: 'fixed', page: 'slide-to-confirm', vue: true, en: "Its hidden loading mark no longer turns while nothing is loading, which kept the browser busy for as long as the page was open." },
      { kind: 'fixed', vue: true, en: "Glass whose shader is still compiling keeps its CSS look until it is ready. The page could stop until then, most of all on Windows." },
      { kind: 'fixed', page: 'dialog', vue: true, en: "Glass that stands on another surface, such as a button in a dialog, shows that surface behind it and not the page under it." },
      { kind: 'fixed', page: 'select', vue: true, en: "A Select without a label leaves no empty space for one, and `aria-label` and `aria-labelledby` name its button." },
    ],
  },
  {
    version: '4.0.7',
    date: '2026-12-27',
    title: { en: "An image from another site no longer stops the glass." },
    changes: [
      { kind: 'fixed', page: 'popover', also: ['dropdown-menu', 'select', 'menu'], vue: true, en: "A popup closed at the very moment it opened could stay in the page for up to a minute. It now leaves at once." },
      { kind: 'fixed', page: 'popover', also: ['dropdown-menu'], vue: true, en: "Popover and Dropdown Menu open around their button again, not below it." },
      { kind: 'new', vue: true, en: "Every component follows a right-to-left page: layout, motion, dragging and arrow keys. RangeSlider takes locales for its digits." },
      { kind: 'fixed', page: 'date-reel', vue: true, en: "On a server-rendered page the reels say the value the browser holds. A date worked out from the time could leave screen readers with the server's." },
      { kind: 'fixed',
        en: "Once a page drew an image from another site into a `<canvas>` behind a glass, every glass on the page could stop being drawn. The glass now leaves out a canvas the browser no longer lets it read, and an error in one glass never stops the others: it is written to the console." },
    ],
  },
  {
    version: '4.0.6',
    date: '2026-12-27',
    title: { en: "Glass that comes into view on a busy page always draws." },
    changes: [
      { kind: 'fixed',
        en: "On a busy page, a glass that came into view while the page was still settling could stay without its glass until the next scroll: the browser reported \"out of view\" and \"in view\" together, and the kit read only the first. It now reads the last." },
    ],
  },
  {
    version: '4.0.5',
    date: '2026-12-25',
    title: { en: "What opens has the colour of its button." },
    changes: [
      { kind: 'fixed', page: 'menu', also: ['popover','dropdown-menu','select','toast','dialog','accordion'],
        en: "On a dark page, a menu, a popover, a list, a toast, a dialog and an accordion are the grey of the buttons beside them. They were black. A light page looks as it did, and so does an app on the `liquid` glass. A `tint` of your own now covers with that grey too." },
    ],
  },
  {
    version: '4.0.4',
    date: '2026-12-24',
    title: { en: "The same glass, with less work." },
    changes: [
      { kind: 'improved',
        en: "Every glass asks less of the phone or the computer it is on and looks as it did. Its shader is made of only the parts it needs and compiles beside the page, so the page no longer stops while its glass comes. Frost that has not changed is kept instead of being worked out again, and a picture of the page that came out the same is not sent to the GPU again." },
    ],
  },
  {
    version: '4.0.3',
    date: '2026-12-24',
    title: { en: "The default glass is frosted to its edge." },
    changes: [
      { kind: 'improved',
        en: "`hybrid`, the default glass, now blurs what is behind it exactly as `frosted` does, to the very edge. The sharp band along its rim, which bent the page, is gone from every control, and from a `hybrid` Card on a light page. Its light still follows the pointer, and a `hybrid` Card on a dark page looks as it did." },
    ],
  },
  {
    version: '4.0.2',
    date: '2026-12-24',
    title: { en: "Tab Bar's lens is frosted, and you can choose it." },
    changes: [
      { kind: 'improved', page: 'tab-bar',
        en: "On the default `hybrid` glass, the lens of Tab Bar is now the one of `frosted`: lit from above to go with the bar, with a fine line and a soft shadow round it. The new `lens` prop chooses: `lens=\"liquid\"` keeps the clear lens with the bright rim it had." },
      { kind: 'improved', page: 'tab-bar',
        en: "A press lights the bar of Tab Bar as it lights a button, only more softly: the light comes up where the press lands, stays while it is held and fades as it spreads." },
    ],
  },
  {
    version: '4.0.1',
    date: '2026-12-23',
    title: { en: "Toasts wear Card's frame." },
    changes: [
      { kind: 'improved', page: 'toast',
        en: "A toast has the frame of a Card, as Dialog and the opened menus do: light along its rim, a thin dark line outside it and corners that ease into the edges, in place of the flat line it had. Its tint and frost are as they were. An `optics.borderColor`, `borderWidth` or `borderAlpha` of yours still draws its line." },
    ],
  },
  {
    version: '4.0.0',
    date: '2026-12-23',
    title: { en: "Version 4: a new glass on every control, two for Card, and Tab Bar." },
    changes: [
      { kind: 'new', page: 'tab-bar',
        en: "Tab Bar holds the main sections of an app, each an icon over a short word. Press a tab and the selection lifts into a lens that magnifies it in the selected colour; drag past either end and the whole bar stretches after the pointer, then springs back. The motion is ported from the open-source `unzoid/liquid-glass` (MIT) onto the kit's own engine. Keyboard, focus and panels come from UI SDK." },
      { kind: 'improved', page: 'card',
        en: "Card has two new glasses and a playground on its page to try them. It is `frosted` by default now; `surface=\"clear\"` shows the page sharp and bends it at the rim. `tintAmount` sets how milky it is, `tintColor` colours it, and both glasses adapt to what is behind them so your text stays readable. `surface=\"liquid\"` keeps the earlier card. Ported from `unzoid/liquid-glass` (MIT)." },
      { kind: 'improved', page: 'slide-to-confirm',
        en: "The thumb of Slide to Confirm rests as clear glass instead of white. Held, it is the lens it was; it still turns white while the action runs and takes the fill's colour once it is done. Under `<GlassSurfaceProvider surface=\"liquid\">` it stays white." },
      { kind: 'improved', page: 'button-group',
        en: "Button Group is clear glass by default: it bends the page behind it instead of being white. A `bg-*` class still colours it, and `material=\"tinted\"` brings the white one back." },
      { kind: 'improved',
        en: "What opens over the page wears Card's frame: Dialog and its `alert`, and the surfaces of Select, Dropdown Menu, Popover and Menu. Light runs along the rim, a thin dark line lies outside it and the corners ease into the edges, in place of the flat line they had. Their tint and frost are as they were." },
      { kind: 'improved',
        en: "The controls look different: a new glass, `hybrid`, is the default. It is frosted in the middle so labels read, clear at the rim where it bends the page, and lit from the side the pointer is on. Button, Action Button, clear Button Group, Tabs, Tab Bar, Search, Input and the buttons of Select, Dropdown Menu, Popover and Menu wear it. To keep the glass you have, wrap the app in `<GlassSurfaceProvider surface=\"liquid\">`; anything with a `tint`, `blur` or `optics` of your own keeps it already. A third glass, `frosted`, is milky to its edge." },
      { kind: 'improved',
        en: "`liquid` glass reads over text: where the page has text behind a Button, an Action Button, a clear Button Group, Tabs or a Tab Bar, the glass covers and blurs it as Card does, and clears again when the text is gone. On any other backdrop it looks as it did, and a `tint` of your own is kept." },
    ],
  },
  {
    version: '3.4.36',
    date: '2026-12-23',
    title: { en: "The first pull of a slide takes no picture of the page." },
    changes: [
      { kind: 'improved', page: 'sweep', also: ['slide-to-confirm'],
        en: "The lean begins with the picture of the page `warmSweep` made ahead of it, when nothing on the page has changed since; after any change (the theme, a scroll, a text, a font, a focus) it takes its own, as before. That is one picture less just as the thumb begins to move. The sweep also keeps its canvases and textures from one turn to the next where the size is the same, and lets go of the ones made for sizes the window no longer has. Every frame looks as it did. From the work of Yusang-park and ConfusedDays." },
    ],
  },
  {
    version: '3.4.35',
    date: '2026-12-23',
    title: { en: "Switch, Checkbox and Slider show without WebGL2." },
    changes: [
      { kind: 'fixed',
        en: "Where the browser has no WebGL2, Switch, Checkbox and Slider left only their labels on the page. They now show a plain CSS track, knob or box in the same sizes and colours. The same look steps in while a lost graphics context has not come back within a second." },
    ],
  },
  {
    version: '3.4.34',
    date: '2026-12-23',
    title: { en: "No blue outline around Slide to Confirm under a finger." },
    changes: [
      { kind: 'fixed', page: 'slide-to-confirm',
        en: "Dragging the slide on a phone drew the blue focus outline around it. The outline is for the keyboard again: it shows when Tab or a key brings you to the slide, never under a finger or a mouse." },
    ],
  },
  {
    version: '3.4.33',
    date: '2026-12-23',
    title: { en: "Action Button stands on UI SDK's Button." },
    changes: [
      { kind: 'improved', page: 'action-button',
        en: "Action Button takes its press, its busy state and its focus from UI SDK's Button. It looks and moves as before. With `type=\"submit\"`, pressing it again while it is pending or done no longer sends the form a second time. It also takes `focusableWhenDisabled`." },
    ],
  },
  {
    version: '3.4.32',
    date: '2026-12-23',
    title: { en: "Slide to Confirm stands on UI SDK's Slider." },
    changes: [
      { kind: 'improved', page: 'slide-to-confirm', also: ['sweep'],
        en: "Slide to Confirm takes its keyboard, focus and ARIA from UI SDK's Slider: a native range input lies unseen over the track, which a phone's screen reader can move with its own gestures. It looks and moves as before. Page Up and Page Down move it in fifths (they were quarters), and a disabled `<fieldset>` around it disables it." },
    ],
  },
  {
    version: '3.4.31',
    date: '2026-12-23',
    title: { en: "Keyboard focus shows in Accordion, Dialog, Popover, Toast, Search and Input too." },
    changes: [
      { kind: 'fixed',
        en: "Tab onto an Accordion heading, or onto a button inside a Dialog, a Popover, a Toast, Search or Input, and the blue outline marks it. The class that hides the browser's own outline had been hiding this one with it. A click or a tap on them still draws no outline." },
    ],
  },
  {
    version: '3.4.30',
    date: '2026-12-23',
    title: { en: "Buttons in a dialog keep their edges." },
    changes: [
      { kind: 'fixed', page: 'button',
        en: "A button in a dialog or a popover could lose part of its glass where it lay over a button of the page behind it. Buttons still melt together within the same dialog. Thanks to MuChuan129." },
    ],
  },
  {
    version: '3.4.29',
    date: '2026-12-23',
    title: { en: "Select: search and groups for a long list." },
    changes: [
      { kind: 'improved', page: 'select',
        en: "Options take a `group` and stand under its name. `search` puts a field over the list that narrows it as you type, by an option's label or its group's name, and `empty` is what shows when nothing matches. Without them Select is as it was. Thanks to laulj." },
    ],
  },
  {
    version: '3.4.28',
    date: '2026-12-23',
    title: { en: "Switch cancels a drag when disabled, and a menu button keeps its size in a scaled panel." },
    changes: [
      { kind: 'fixed', page: 'switch',
        en: "Releasing a Switch disabled during a drag leaves its value alone. Once enabled again, it responds to the first press of Space. Thanks to zy19940510." },
      { kind: 'fixed',
        en: "The button of a Select, Dropdown Menu or Popover inside a scaled parent, such as a panel that grows as it opens, has its glass at its own size and place. It used to be drawn at the wrong size and off to one side, and could stay that way once the panel had settled. Thanks to HEOJUNFO." },
    ],
  },
  {
    version: '3.4.27',
    date: '2026-12-22',
    title: { en: "Glass buttons and triggers show keyboard focus again." },
    changes: [
      { kind: 'fixed',
        en: "Tab onto a Button, a Select or Dropdown Menu trigger, or any other control that wears glass, and a blue outline marks it. Once the glass drew, the focus ring went with the rest of the fill on the host. The ring is now an outline, so it also shows in forced-colors mode." },
    ],
  },
  {
    version: '3.4.26',
    date: '2026-12-16',
    title: { en: "Glass draws an inline box that wraps line by line." },
    changes: [
      { kind: 'fixed',
        en: "A highlight, an inline code chip or a link underlined with a bottom border that runs over several lines is drawn under the glass as the page draws it: each line its own piece, the ends closed, every line underlined. It used to be one box around all the lines, over the words before and after it. With `box-decoration-break: clone` each line is a whole box. Thanks to HEOJUNFO." },
    ],
  },
  {
    version: '3.4.25',
    date: '2026-12-16',
    title: { en: "Long Select lists scroll sooner." },
    changes: [
      { kind: 'fixed', page: 'select',
        en: "After the first eight options start to rise, the remaining options rise together with the eighth. Long lists can be scrolled as soon as this short animation ends." },
    ],
  },
  {
    version: '3.4.24',
    date: '2026-12-16',
    title: { en: "Search: the line under the field goes with the last letter." },
    changes: [
      { kind: 'improved', page: 'search',
        en: "Clear the field and the line under it fades out at once (200 ms, opacity only). It used to stay until the glass had shut over the results." },
    ],
  },
  {
    version: '3.4.23',
    date: '2026-12-14',
    title: { en: "Date Reel: the mouse wheel works with reduced motion." },
    changes: [
      { kind: 'fixed', page: 'date-reel',
        en: "With reduced motion on, the mouse wheel now moves straight from one entry to the next. Small turns still add up, and the field takes the value once scrolling stops." },
    ],
  },
  {
    version: '3.4.22',
    date: '2026-12-14',
    title: { en: "Search: a late result leaves the next search alone." },
    changes: [
      { kind: 'fixed', page: 'search',
        en: "Choose a result and start typing again while its action runs. When that action succeeds, the new text and its results stay in the field." },
    ],
  },
  {
    version: '3.4.21',
    date: '2026-12-14',
    title: { en: "Action Button: starting over also drops the old page change." },
    changes: [
      { kind: 'fixed', page: 'action-button',
        en: "Change `resetKey` while an action is pending or while the wave gathers and its `sweep.change` no longer takes you to another page when the old action succeeds." },
    ],
  },
  {
    version: '3.4.20',
    date: '2026-12-14',
    title: { en: "Slide to Confirm: disabling the track stops a slide in progress." },
    changes: [
      { kind: 'fixed', page: 'slide-to-confirm',
        en: "If the track is disabled during a drag or a key press, the thumb goes back without calling `onConfirm`. An action that has already started still runs to completion." },
    ],
  },
  {
    version: '3.4.19',
    date: '2026-12-14',
    title: { en: "Slider: the thumb follows the same steps as the arrow keys." },
    changes: [
      { kind: 'fixed', page: 'slider',
        en: "With `:min=\"1\"` and `:step=\"2\"`, a press or drag now picks 1, 3, 5 and so on. The number beside the label shows fractional steps too, just as the form submits them." },
    ],
  },
  {
    version: '3.4.12',
    date: '2026-12-12',
    title: { en: "A button's shadow no longer jumps as a pull begins." },
    changes: [
      { kind: 'fixed', page: 'button',
        en: "Press a button, hold it and drag away: in the frame the pull began, its shadow grew at both sides at once, and shrank back in steps while the button was held and when it came to rest. The canvas takes more room in that frame, for the stretch, and the shadow fades out before the canvas's edge, so it moved out with it. The engine now knows which room is for the glass alone (`room` on a lens), and the shadow ends where it did before the pull. Button, Action Button and Button Group; a button that is not pulled draws what it drew, to the pixel." },
    ],
  },
  {
    version: '3.4.10',
    date: '2026-12-12',
    title: { en: "Sweep's ring gathers before it leaves, and no longer bends the page while it waits." },
    changes: [
      { kind: 'improved', page: 'sweep',
        en: "A ring from under a control (`from: 'center'`: Action Button's `sweep`, the Pay now button on this page) now gathers before it leaves, as a wave from an edge has done since 3.4.9: for a quarter of a second the page is drawn a little towards the control, and the ring leaves. That is its whole way in: the page is no longer leaned in while the work runs, in a picture of its own, nor struck when it is done, so nothing moves while the page waits and the wave begins as soon as the work is done, where it used to wait a second and a half at the least. The turn is lighter for it: measured as a phone runs it (the processor slowed six times), the ring on this page takes two pictures of the page where it took four or five, and 10 frames come late where 24 did. Only a page that a slide has already pulled in (`pullPage`, as on this site's landing page) keeps its lean and its blow, and its ring leaves at once, as before." },
    ],
  },
  {
    version: '3.4.9',
    date: '2026-12-12',
    title: { en: "Sweep's wave has a look for light pages." },
    changes: [
      { kind: 'improved', page: 'sweep',
        en: "The wave now draws a light surface differently: on a light page its colour is 40% fainter, the blur along its front lighter, the line at its edge and its particles near-black instead of white, and the near-white core behind the front is left out. The page's own colour decides, by the package's rule, as the wave leaves. On a dark page nothing changes, to the pixel; four colours of your own stay as they are on both. Measured against the package's preview frame by frame: the same numbers go to the shader in every frame, in both looks." },
      { kind: 'improved', page: 'sweep',
        en: "A wave that comes from an edge of the screen (`top`, `bottom`, `left`, `right`) now gathers before it leaves: for half a second the page is drawn towards that edge, light gathers on it and particles run in to it, and then the front leaves. That is its whole way in: the page is no longer leaned in and struck first, so the wave begins as soon as the work is done. It now gathers and leaves along the whole of that edge, from one end to the other, where it used to leave from a part of it. A ring from under a control (`center`, Action Button, Slide to Confirm) keeps the lean and the blow and leaves at once, as before." },
    ],
  },
  {
    version: '0.1.1',
    changes: [
      {
        en: 'Tabs, Slide to Confirm, Badge and other glass surfaces keep their canvas dimensions when Vue updates the view.',
      },
      {
        en: 'Popovers and dropdown menus stay within the viewport when they switch sides near a screen edge.',
      },
      {
        en: 'Updated the live examples, including the moving backdrop on Card, the alarm slider and the menu controls. Switching to the code tab preserves the state of the example.',
      },
      {
        en: 'The documentation opens in English. Choose Türkçe in the footer to switch languages. Navigation now highlights the current section as you scroll.',
      },
    ],
  },
  {
    version: '0.1.0',
    changes: [{
      en: 'First Vue 3 release with TypeScript declarations, compiled styles and bilingual Nuxt documentation.',
    }],
  },
]

/** A component's changes, the newest first. */
export const newsOf = (slug: string) => releases.flatMap(({ version, changes }) =>
  changes.filter(change => change.page === slug || change.also?.includes(slug)).map(change => ({ version, change })))

/** New for a component Liquid Glass UI 4.0 added, Updated for one it changed. */
export function badgeOf(slug: string) {
  const news = newsOf(slug).filter(({ version, change }) => !change.vue && version.startsWith('4.'))
  return news.some(({ change }) => change.kind === 'new') ? 'new' : news.length ? 'updated' : undefined
}
