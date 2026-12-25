# animation

Play a keyframe when an element becomes visible — straight from markup. One
script, one stylesheet, no dependencies, framework-agnostic.

```html
<section data-pg-animation="fadeUp">…</section>
```

```sh
npm install @plusguard/animation
```

```ts
import { initAnimation } from "@plusguard/animation";
import "@plusguard/animation/index.css";

initAnimation();
```

Or from CSS, which lets you pick the cascade layer:

```css
@import "@plusguard/animation/index.css" layer(components);
```

### Without a build step

Load both halves straight from jsDelivr — no install, and the page works
when opened by double-clicking:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@plusguard/animation@1.1.2/index.css" />

<script type="module">
    import { initAnimation } from "https://cdn.jsdelivr.net/npm/@plusguard/animation@1.1.2/dist/index.js";

    initAnimation();
</script>
```

Pin the version (`@1.1.1`) on a live site. A pinned URL never changes;
`@1` follows the newest 1.x release.

## Files

| File              | For                                                              |
| ----------------- | ---------------------------------------------------------------- |
| `index.ts`        | TypeScript source — import it directly in a TS / bundler project |
| `index.css`       | The CSS half: hiding, playing, and the built-in keyframes        |
| `dist/index.js`   | Compiled ES module — plain HTML, no build step                   |
| `dist/index.d.ts` | Types for `dist/index.js`                                        |

Importing `dist/index.js` from your own files? Serve the page over HTTP —
browsers block module imports on `file://`.

`dist/` is committed. After editing `index.ts`, rebuild it:

```sh
npx -p typescript tsc index.ts --outDir dist --declaration --target es2020 --module es2020 --lib dom,es2020 --strict
```

## Attributes

| Attribute                    | Meaning                                                              |
| ---------------------------- | -------------------------------------------------------------------- |
| `data-pg-animation`          | Keyframe to play, without its `pg-` prefix: `fadeUp`                 |
| `data-pg-animation-duration` | Duration in ms. Default `700`                                        |
| `data-pg-animation-delay`    | Delay in ms. Default `0` — stagger a list with growing values        |
| `data-pg-animation-repeat`   | Play every time it becomes visible, not just the first time          |
| `data-pg-animation-played`   | `"true"` while it plays and after — written by animation, not by you |

## Keyframes

Named by the direction of travel.

| Value       | Movement                      |
| ----------- | ----------------------------- |
| `fadeUp`    | Rises 150px from below        |
| `fadeDown`  | Drops 45px from above         |
| `fadeLeft`  | Slides in from the right edge |
| `fadeRight` | Slides in from the left edge  |
| `fade`      | Fades in where it stands      |
| `slideIn`   | Slides 24px in from the right |

`slideIn` is the short one for items inside something that is itself
moving — links in a drawer that slides in.

Add your own with the `pg-` prefix, then name it without:

```css
@keyframes pg-pop {
    from {
        opacity: 0;
        transform: scale(0.6);
    }
}
```

```html
<div data-pg-animation="pop">…</div>
```

Keyframes set only `from`, so the element ends in its own state — its own
`transform`, for example, is not overwritten.

## Styling

Change the defaults with variables, not by repeating rules:

```css
:root {
    --pg-animation-duration: 900ms;
    --pg-animation-easing: ease-out;
}
```

| Variable                  | Default                         |
| ------------------------- | ------------------------------- |
| `--pg-animation-duration` | `700ms`                         |
| `--pg-animation-delay`    | `0ms`                           |
| `--pg-animation-easing`   | `cubic-bezier(0.16, 1, 0.3, 1)` |

## Replaying in menus and panels

`data-pg-animation-repeat` resets the element when it leaves the viewport.
Menu items in a drawer that slides off-screen leave with it, so they replay
on every opening — whatever opens the drawer:

```html
<aside class="drawer">
    <a data-pg-animation="slideIn" data-pg-animation-repeat data-pg-animation-delay="150">Home</a>
    <a data-pg-animation="slideIn" data-pg-animation-repeat data-pg-animation-delay="220">About</a>
</aside>
```

It works when the panel is hidden by moving it out of view or by
`display: none`. A panel that only fades in place (`opacity: 0`) never
leaves the viewport, so the browser keeps calling it visible. For that case,
take the animation away while your panel is closed — the browser replays it
from the start when the rule stops matching:

```css
.panel:not(.is-open) [data-pg-animation] {
    animation-name: none;
}
```

## After a skeleton

Grey where a card will be, then the card with a keyframe of its own: put both
in one place, the card on top, and take the grey away at the right moment.

```html
<div style="display: grid">
    <div style="grid-area: 1 / 1" aria-hidden="true">…the grey…</div>
    <div style="grid-area: 1 / 1" data-pg-animation="fadeUp">…the card…</div>
</div>
```

| The card                                    | Its grey goes on | Why                                                       |
| ------------------------------------------- | ---------------- | --------------------------------------------------------- |
| moves — every keyframe but `fade`           | `animationstart` | A card on its way over or beside its grey reads as two    |
| stays where it is — `fade`                  | `animationend`   | Gone first, the place would be empty for a moment: a blink |

`animationstart` comes after the card's delay, so a late card's place is not
left empty while it waits. Listen on the card itself: skeleton's shimmer is an
animation too, and its events bubble. Grey further down the page, that nobody
has seen, can go at once — and must with reduced motion, where nothing plays
and neither event comes.

On a site, `fade` is the calm choice for what comes from a server, and it can
be the words alone: the card or the row stays, and what is in it fades. The
others are at their best on what is already in the page and scrolls into view.

## Behaviour

- **Visibility, not scroll events.** An `IntersectionObserver` reports when
  an element crosses the viewport. Nothing runs while you scroll, and smooth
  scrolling libraries that move the real page (Lenis) work as they are.
- **Elements added later** — a route change, a loaded list — are picked up
  by a `MutationObserver`.
- **No JavaScript, no hiding.** Elements are hidden only under
  `@media (scripting: enabled)`, so a page without the script still shows
  everything.
- **Reduced motion.** With `prefers-reduced-motion: reduce` nothing is hidden
  and nothing moves.
- **Skipped elements.** A jump past an element (an anchor link to the
  bottom) never makes it visible, so it plays when you scroll back to it.
- Elements visible on load are hidden until the script runs, then play.

## React

Call `initAnimation` once, in an effect — it returns its own cleanup:

```tsx
useEffect(() => initAnimation(), []);
```

Do not render `data-pg-animation-played` yourself; animation owns it.

See [`examples/react/Example.tsx`](examples/react/Example.tsx): the same page
as the static example, section by section, each a component of its own —
the cards added later are React state, the panel's open class too. The
plain HTML version is [`examples/static/index.html`](examples/static/index.html).

The photos in the examples are from [Unsplash](https://unsplash.com/license).

## In practice, with our other packages

The same page once more, the way we would build it on a site — start from
this one: [`examples/in-practice/static`](examples/in-practice/static/index.html),
[`examples/in-practice/react`](examples/in-practice/react/Example.tsx), and
the look they share, [`example.css`](examples/in-practice/example.css).

| Package            | What it does there                                                       |
| ------------------ | ------------------------------------------------------------------------ |
| `image`            | The box each picture sits in, grey until the file is there               |
| `skeleton`         | Grey cards and lines where content is still on its way                   |
| `loading-progress` | The line along the top, until nothing on the page is `aria-busy`         |
| `target-functions` | Opens and closes the panel; its items play from `data-pg-target-active`  |
| `scrollbar`, Lenis | The page's scroll and its bar; animation needs to know of neither        |

Each picture is a `<picture>`: a `<source type="image/avif">` and a JPEG under
it, both with `srcset` and `sizes`, so every screen fetches the file as wide as
its card and no more. The example on its own, above, keeps a plain `<img>`.

Lenis with our own bar is what we recommend, and what the page opens with;
two switches at its top show it without either. It stands on the skeleton
every site of ours has — the page in `.pg-bodyUp`, the footer in
`.pg-bodyDown`, both in `.pg-body`.

The box at the top left is the example's, not the page's: how long the
made-up server takes, from 0 to 5 seconds. On a site, leave out its files —
`demo.css`, `static/demo.js` and `react/DemoWait.tsx`.
