"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type AnimationEvent, type CSSProperties } from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { initAnimation } from "@plusguard/animation";
import { initImage } from "@plusguard/image";
import { initLoadingProgress, startLoading } from "@plusguard/loading-progress";
import { initScrollbar } from "@plusguard/scrollbar";
import { initTargetFunctions } from "@plusguard/target-functions";
import "lenis/dist/lenis.css";
import "@plusguard/animation/index.css";
import "@plusguard/target-functions/index.css";
import "@plusguard/skeleton/index.css";
import "@plusguard/loading-progress/index.css";
import "@plusguard/image/index.css";
import "@plusguard/scrollbar/index.css";
import "../example.css";
// Demo only: the box at the top left. On a site, leave both out.
import { DemoWait, readWait } from "./DemoWait";
import "../demo.css";

/*
 * animation, in practice: the same page as examples/react, the way we would
 * build it on a site — with our other packages doing their part.
 *
 *   image              the box each picture sits in, grey until it is there
 *   skeleton           what stands in for content still on its way
 *   loading-progress   the line along the top until all of it is there
 *   target-functions   opens and closes the panel
 *   scrollbar, Lenis   Plus Scroll: the page's scroll and its bar — what we
 *                      recommend; the page works the same without them
 *
 * On the skeleton every site of ours has: .pg-body > .pg-bodyUp +
 * .pg-bodyDown.
 *
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <LoadingLine />
 *       <PlusGuard />
 *       <SmoothScroll />
 *       <PageBar />
 *       <div className="pg-body">…</div>
 *   </body>
 *
 * Elements rendered later — on another route, after a fetch — are picked up on
 * their own. Do not render data-pg-animation-played yourself: animation owns
 * it, as target-functions owns data-pg-target-active after the first render.
 * On Next, loading-progress wants to hear of a route change as well:
 * doneLoading(), in its README.
 */
export function PlusGuard() {
    useEffect(() => {
        const stops = [initLoadingProgress(), initImage(), initAnimation(), initTargetFunctions(), initScrollbar()];
        return () => stops.reverse().forEach((stop) => stop());
    }, []);
    return null;
}

/* Written "loading": it runs from the first paint, and fills once the page has
   loaded and nothing on it is aria-busy any more. */
export function LoadingLine() {
    return <div data-pg-loading-progress="" data-pg-loading-progress-state="loading" suppressHydrationWarning />;
}

/* Plus Scroll, recommended: Lenis and our own bar. Either works without the
   other, and animation needs to know of neither. autoToggle stops Lenis while
   something locks the page. */
export function SmoothScroll() {
    return (
        <ReactLenis root options={{ autoToggle: true }}>
            <BarPress />
        </ReactLenis>
    );
}

/* The bar taken hold of: a glide still running stops there. */
function BarPress() {
    const lenis = useLenis();
    useEffect(() => {
        if (!lenis) return;
        const onPress = (e: PointerEvent) => {
            if ((e.target as Element).closest('[data-pg-scrollbar=""]')) lenis.scrollTo(lenis.scroll, { immediate: true });
        };
        addEventListener("pointerdown", onPress, true);
        return () => removeEventListener("pointerdown", onPress, true);
    }, [lenis]);
    return null;
}

/* Left out, the browser's own bar shows. */
export function PageBar() {
    return (
        <div data-pg-scrollbar="">
            <div data-pg-scrollbar-grip="">
                <div data-pg-scrollbar-thumb="" />
            </div>
        </div>
    );
}

/* The server, played by a timer: on a site, a fetch — or, on Next, a server
   component in a <Suspense>, with the same skeleton as its fallback. It takes
   as long as the box at the top left says. */
const server = () => new Promise<void>((done) => setTimeout(done, readWait()));

function useServer(): boolean {
    const [here, setHere] = useState(false);
    useEffect(() => {
        let gone = false;
        server().then(() => gone || setHere(true));
        return () => {
            gone = true;
        };
    }, []);
    return here;
}

/* The example's photos, by number — from Unsplash, each cut to 3 / 2 in up to four
   widths, the largest here. On Next, next/image does the sizes, AVIF and the lazy
   loading by itself; the box, the grey and data-pg-image stay. */
const IMAGES = "https://cdn.jsdelivr.net/gh/omisilli/animation@main/examples/in-practice/images";
export const PHOTOS: Record<number, { width: number; alt: string }> = {
    1: { width: 960, alt: "Trees in front of a glass hall" },
    2: { width: 480, alt: "A tree between two mesh towers" },
    3: { width: 720, alt: "A white atrium with stairs" },
    4: { width: 960, alt: "A skyscraper above the city" },
    5: { width: 480, alt: "People under a glass roof" },
    6: { width: 960, alt: "A wall of wooden lattice" },
    7: { width: 480, alt: "Concrete walls under a glass roof" },
    8: { width: 720, alt: "Red columns along a curved front" },
    9: { width: 480, alt: "A concrete roof over a garden" },
    10: { width: 960, alt: "A food hall, seen from above" },
    11: { width: 480, alt: "A round skylight" },
    12: { width: 960, alt: "A riverside at night, lit green" },
};

const list = (n: number, type: string) =>
    [320, 480, 720, 960]
        .filter((w) => w <= PHOTOS[n].width)
        .map((w) => `${IMAGES}/photo-${String(n).padStart(2, "0")}-${w}.${type} ${w}w`)
        .join(", ");

/* How wide a card is drawn. With "auto", Chrome measures it itself; the rest is for
   the browsers that do not. */
const SIZES = "auto, (min-width: 48rem) 16rem, (min-width: 40rem) 50vw, calc(100vw - 2.5rem)";

/* AVIF where the browser takes it, JPEG where not; and of either, the file as wide
   as the card is on this screen. A picture of another shape on a phone would have a
   <source media> of its own; these are 3 / 2 on every screen.
   image's box: grey until the file is there, then the whole picture. fade: only
   where the words beside it fade in too. */
export function Photo({ n, fade }: { n: number; fade?: boolean }) {
    const { width, alt } = PHOTOS[n];
    return (
        <div className="pg-imageGroup" data-pg-image-frame="">
            <picture>
                <source type="image/avif" srcSet={list(n, "avif")} sizes={SIZES} />
                <img
                    data-pg-image=""
                    data-pg-image-fade={fade ? "" : undefined}
                    loading="lazy"
                    src={`${IMAGES}/photo-${String(n).padStart(2, "0")}-480.jpg`}
                    srcSet={list(n, "jpg")}
                    sizes={SIZES}
                    width={width}
                    height={(width * 2) / 3}
                    alt={alt}
                />
            </picture>
        </div>
    );
}

/* The cards added later take the page's pictures in turn. */
const ADDED = [4, 12, 6, 8, 5, 1, 10, 9, 3, 2, 11, 7, 4, 5, 6];

/* A card of the grids: its photo, its name, a line under it, and the
   attributes that make it move. */
export type CardProps = {
    photo: number;
    name: string;
    text: string;
    animation: string;
    delay?: number;
    duration?: number;
    repeat?: boolean;
    accent?: boolean;
    style?: CSSProperties;
};

export function Card({ photo, name, text, animation, delay, duration, repeat, accent, style }: CardProps) {
    return (
        <div
            className={accent ? "card accent" : "card"}
            data-pg-animation={animation}
            data-pg-animation-delay={delay}
            data-pg-animation-duration={duration}
            data-pg-animation-repeat={repeat ? "" : undefined}
            style={style}
        >
            <Photo n={photo} />
            <div className="text">
                <strong>{name}</strong>
                <span>{text}</span>
            </div>
        </div>
    );
}

/* What stands in for a card: the same boxes and lines, in skeleton's grey. */
export function GreyCard() {
    return (
        <div className="card" aria-hidden="true">
            <div className="pg-imageGroup" data-pg-skeleton="" style={{ borderRadius: 0 }} />
            <div className="text">
                <strong className="wait" data-pg-skeleton="text" />
                <span className="wait" data-pg-skeleton="text" />
            </div>
        </div>
    );
}

/* A card's place. A card that moves takes its grey away as it sets out — after its
   delay, if it has one. One that fades in place keeps it under itself until it is
   there: gone first, the place would blink. Grey nobody has seen, or nothing will
   play over, goes at once. */
function Slot({ card, here }: { card: CardProps; here: boolean }) {
    const place = useRef<HTMLDivElement>(null);
    const [grey, setGrey] = useState(true);
    useLayoutEffect(() => {
        if (!here || !place.current) return;
        const { top, bottom } = place.current.getBoundingClientRect();
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still || bottom < 0 || top > innerHeight) setGrey(false);
    }, [here]);
    // The card's own events only: the grey's shimmer is an animation too.
    const gone = (event: AnimationEvent) => {
        if ((event.target as Element).hasAttribute("data-pg-animation")) setGrey(false);
    };
    return (
        <div
            className="slot"
            ref={place}
            onAnimationStart={card.animation === "fade" ? undefined : gone}
            onAnimationEnd={gone}
        >
            {grey && <GreyCard />}
            {here && <Card key="card" {...card} />}
        </div>
    );
}

/* The cards come from the server. aria-busy tells screen readers, and holds the
   line at the top. */
export function Cards({ cards }: { cards: CardProps[] }) {
    const here = useServer();
    return (
        <div className="grid" aria-busy={!here} aria-label={here ? undefined : "Loading the cards"}>
            {cards.map((card, i) => (
                <Slot key={i} card={card} here={here} />
            ))}
        </div>
    );
}

/* 1 · The built-in keyframes, named by the direction of travel. */
export const BUILT_IN: CardProps[] = [
    { photo: 4, name: "fadeUp", text: "rises from below", animation: "fadeUp" },
    { photo: 12, name: "fadeDown", text: "drops from above", animation: "fadeDown" },
    { photo: 6, name: "fadeLeft", text: "from the right edge", animation: "fadeLeft" },
    { photo: 8, name: "fadeRight", text: "from the left edge", animation: "fadeRight" },
    { photo: 5, name: "fade", text: "in place", animation: "fade" },
    { photo: 1, name: "slideIn", text: "24px from the right — for items in a panel", animation: "slideIn" },
    { photo: 10, name: "fadeUp", text: 'data-pg-animation-duration="2000"', animation: "fadeUp", duration: 2000 },
];

/* 2 · The defaults are CSS variables — on :root for the whole page, or on
   one element as here. In JSX a custom property is a string key of style. */
export const VARIABLES: CardProps[] = [
    { photo: 9, name: "default", text: "700ms · cubic-bezier(0.16, 1, 0.3, 1)", animation: "fadeUp" },
    {
        photo: 3,
        name: "linear",
        text: "--pg-animation-easing · --pg-animation-duration",
        animation: "fadeUp",
        style: { "--pg-animation-easing": "linear", "--pg-animation-duration": "1200ms" } as CSSProperties,
    },
    {
        photo: 2,
        name: "delayed",
        text: "--pg-animation-delay: 400ms",
        animation: "fadeUp",
        style: { "--pg-animation-delay": "400ms" } as CSSProperties,
    },
];

/* 3 · Stagger: the same keyframe with a growing delay. The list comes from the
   server — grey lines first, and in their place fade, not fadeUp: what was
   already on the page does not move. */
export function Stagger({ steps = [0, 100, 200, 300, 400] }: { steps?: number[] }) {
    const here = useServer();
    if (!here)
        return (
            <ul className="list" aria-busy="true" aria-label="Loading the list">
                {steps.map((delay) => (
                    <li key={delay}>
                        <span className="wait" data-pg-skeleton="text" />
                    </li>
                ))}
            </ul>
        );
    return (
        <ul className="list">
            {steps.map((delay) => (
                <li key={delay}>
                    <div data-pg-animation="fade" data-pg-animation-delay={delay}>
                        delay {delay}
                    </div>
                </li>
            ))}
        </ul>
    );
}

/*
 * 4 · A keyframe of the page's own: @keyframes pg-pop, written as
 * data-pg-animation="pop".
 *
 *   @keyframes pg-pop {
 *       from { opacity: 0; transform: scale(0.6); }
 *       60% { transform: scale(1.06); }
 *   }
 */
export const OWN: CardProps[] = [
    { photo: 11, name: "pop", text: "a keyframe of the page's own", animation: "pop", accent: true },
    { photo: 7, name: "pop", text: "delay 120", animation: "pop", delay: 120, accent: true },
    { photo: 4, name: "pop", text: "delay 240", animation: "pop", delay: 240, accent: true },
];

/* 5 · data-pg-animation-repeat: it plays every time it comes back. */
export const REPLAY: CardProps[] = [
    { photo: 5, name: "fadeUp", text: "repeat", animation: "fadeUp", repeat: true },
    { photo: 6, name: "pop", text: "repeat", animation: "pop", repeat: true, delay: 120 },
];

/* 6 · Added later: a card's grey takes the place at once, then the card itself
   in the same place — the picture and the words fade in where the grey was.
   Nothing to call: animation and image see it on their own. */
export function LaterCard({ n }: { n: number }) {
    const here = useServer();
    // The line at the top runs from the press until the card is here.
    useEffect(() => {
        if (here) return;
        return startLoading();
    }, [here]);
    if (!here)
        return (
            <div aria-busy="true" aria-label="Loading a card">
                <GreyCard />
            </div>
        );
    return (
        <div className="card">
            <Photo n={ADDED[(n - 1) % ADDED.length]} fade />
            <div key="here" className="text" data-pg-animation="fade">
                <strong>card {n}</strong>
                <span>added after load</span>
            </div>
        </div>
    );
}

export function AddedLater() {
    const [count, setCount] = useState(0);
    return (
        <>
            <button type="button" onClick={() => setCount((n) => n + 1)}>
                Add a card
            </button>
            <div className="grid added">
                {Array.from({ length: count }, (_, i) => (
                    <LaterCard key={i} n={i + 1} />
                ))}
            </div>
        </>
    );
}

/*
 * 7 · A panel that fades in place, opened and closed by target-functions. It
 * never leaves the viewport, so its items take their animation from its state:
 *
 *   .panel[data-pg-target-active="false"] { opacity: 0; visibility: hidden; }
 *   .panel[data-pg-target-active="false"] [data-pg-animation] { animation-name: none; }
 */
export function Panel() {
    return (
        <>
            <button type="button" data-pg-target-functions="toggle-panel" aria-controls="panel">
                Toggle panel
            </button>
            <div className="panel" id="panel" data-pg-target="panel" data-pg-target-active="false">
                {["First", "Second", "Third"].map((label, i) => (
                    <div key={label} data-pg-animation="slideIn" data-pg-animation-delay={i * 80}>
                        {label}
                    </div>
                ))}
            </div>
        </>
    );
}

/* The example page, as the static one: the same sections, in the same
   order. */
export default function InPractice() {
    // A site has both on: the switches are the example's.
    const [lenis, setLenis] = useState(true);
    const [bar, setBar] = useState(true);
    return (
        <>
            {/* Demo only: how long the made-up server takes. */}
            <DemoWait />
            <LoadingLine />
            <PlusGuard />
            {lenis && <SmoothScroll />}
            {bar && <PageBar />}
            {/* The skeleton. What is fixed over the page stands outside it. */}
            <div className="pg-body">
                <div className="pg-bodyUp">
                    <header className="bar">animation</header>
                    <main>
                        <section className="hero">
                            <h1 data-pg-animation="fadeDown">Play a keyframe when it comes into view.</h1>
                            <p className="lead" data-pg-animation="fade" data-pg-animation-delay={250}>
                                Every effect on this page is one attribute: <code>data-pg-animation</code>. Scroll down.
                            </p>
                            <p className="note" data-pg-animation="fade" data-pg-animation-delay={400}>
                                The same page as the example, with our other packages at work: image, skeleton,
                                loading-progress, target-functions and scrollbar.
                            </p>
                            <div className="switches">
                                <SchemeSwitch />
                                <Switch label="Smooth scroll" on="Lenis" off="Without" value={lenis} set={setLenis} />
                                <Switch label="Scrollbar" on="Our scrollbar" off="Browser's" value={bar} set={setBar} />
                            </div>
                        </section>

                        <h2>Built-in keyframes</h2>
                        <p className="note">
                            Named by the direction of travel. The cards come from the server: grey first, which goes
                            as its card sets out; under <code>fade</code>, which does not move, it stays until the
                            card is there.
                        </p>
                        <Cards cards={BUILT_IN} />

                        <h2>Variables</h2>
                        <p className="note">
                            Change the defaults with CSS variables — on <code>:root</code> for the whole page, or on one
                            element as here.
                        </p>
                        <Cards cards={VARIABLES} />

                        <h2>Stagger</h2>
                        <p className="note">
                            The same keyframe with a growing <code>data-pg-animation-delay</code>. This list comes from the
                            server: grey lines first, and in their place <code>fade</code> — what was already on the page does
                            not move.
                        </p>
                        <Stagger />

                        <h2>Your own keyframe</h2>
                        <p className="note">
                            This page defines <code>@keyframes pg-pop</code> and writes <code>data-pg-animation=&quot;pop&quot;</code>.
                        </p>
                        <Cards cards={OWN} />

                        <h2>Replay</h2>
                        <p className="note">
                            With <code>data-pg-animation-repeat</code> it plays every time it comes back. Scroll it out of view
                            and back again.
                        </p>
                        <Cards cards={REPLAY} />

                        <h2>Added later</h2>
                        <p className="note">
                            Elements added after the page loaded — a new route, a loaded list — are picked up on their own. A
                            card of grey takes the place at once, the line runs at the top, and the words fade in where the
                            grey was.
                        </p>
                        <AddedLater />

                        <h2>A panel that fades in place</h2>
                        <p className="note">
                            It never leaves the viewport, so it is tied to the panel&apos;s own state instead —{" "}
                            <code>data-pg-target-active</code>, which target-functions writes.
                        </p>
                        <Panel />

                        <h2>Also</h2>
                        <ul className="tips">
                            <li>
                                With <em>reduce motion</em> turned on in your system settings, nothing here is hidden and nothing
                                moves.
                            </li>
                            <li>Without JavaScript, animation hides nothing.</li>
                            <li>Smooth-scrolling libraries that move the real page (Lenis) work as they are.</li>
                        </ul>
                    </main>
                </div>
                <div className="pg-bodyDown">
                    <footer className="foot">@plusguard/animation</footer>
                </div>
            </div>
        </>
    );
}

/* ---------- The example's own: its switches ---------- */

type SwitchProps = { label: string; on: string; off: string; value: boolean; set: (value: boolean) => void };

function Switch({ label, on, off, value, set }: SwitchProps) {
    return (
        <div className="scheme" role="group" aria-label={label}>
            <button type="button" aria-pressed={value} onClick={() => set(true)}>
                {on}
            </button>
            <button type="button" aria-pressed={!value} onClick={() => set(false)}>
                {off}
            </button>
        </div>
    );
}

/* ---------- The example's own: the colour scheme, one for every example ---- */

function useScheme() {
    const value = useSyncExternalStore(
        listen,
        () => localStorage.getItem("pg-example-scheme") || "system",
        () => "system",
    );
    const set = (next: string) => {
        localStorage.setItem("pg-example-scheme", next);
        dispatchEvent(new Event("pg-example:kept"));
    };
    return [value, set] as const;
}
function listen(changed: () => void) {
    addEventListener("storage", changed);
    addEventListener("pg-example:kept", changed);
    return () => {
        removeEventListener("storage", changed);
        removeEventListener("pg-example:kept", changed);
    };
}

function SchemeSwitch() {
    const [choice, setChoice] = useScheme();
    // Before the paint, not after it: no flash of the other one.
    useLayoutEffect(() => {
        const system = matchMedia("(prefers-color-scheme: dark)");
        const apply = () => {
            const dark = choice === "dark" || (choice === "system" && system.matches);
            document.documentElement.dataset.scheme = dark ? "dark" : "light";
        };
        apply();
        system.addEventListener("change", apply);
        return () => system.removeEventListener("change", apply);
    }, [choice]);
    return (
        <div className="scheme" role="group" aria-label="Colour scheme">
            {["system", "light", "dark"].map((c) => (
                <button key={c} type="button" aria-pressed={c === choice} onClick={() => setChoice(c)}>
                    {c[0].toUpperCase() + c.slice(1)}
                </button>
            ))}
        </div>
    );
}
