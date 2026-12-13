"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { initAnimation } from "@plusguard/animation";
import "@plusguard/animation/index.css";

/*
 * Next (App Router). Mount once, high in the tree — the root layout:
 *
 *   <body>
 *       <Animation />
 *       {children}
 *   </body>
 *
 * Elements rendered later — on another route, after a fetch — are picked
 * up on their own. It returns its own cleanup.
 *
 * Do not render data-pg-animation-played yourself: animation owns it.
 */
export function Animation() {
    useEffect(() => initAnimation(), []);
    return null;
}

/* A card of the grids: its name, a line under it, and the attributes that
   make it move. */
export type CardProps = {
    name: string;
    text: string;
    animation: string;
    delay?: number;
    duration?: number;
    repeat?: boolean;
    accent?: boolean;
    style?: CSSProperties;
};

export function Card({ name, text, animation, delay, duration, repeat, accent, style }: CardProps) {
    return (
        <div
            className={accent ? "card accent" : "card"}
            data-pg-animation={animation}
            data-pg-animation-delay={delay}
            data-pg-animation-duration={duration}
            data-pg-animation-repeat={repeat ? "" : undefined}
            style={style}
        >
            <strong>{name}</strong>
            <span>{text}</span>
        </div>
    );
}

export function Cards({ cards }: { cards: CardProps[] }) {
    return (
        <div className="grid">
            {cards.map((card, i) => (
                <Card key={i} {...card} />
            ))}
        </div>
    );
}

/* 1 · The built-in keyframes, named by the direction of travel. */
export const BUILT_IN: CardProps[] = [
    { name: "fadeUp", text: "rises from below", animation: "fadeUp" },
    { name: "fadeDown", text: "drops from above", animation: "fadeDown" },
    { name: "fadeLeft", text: "from the right edge", animation: "fadeLeft" },
    { name: "fadeRight", text: "from the left edge", animation: "fadeRight" },
    { name: "fade", text: "in place", animation: "fade" },
    { name: "slideIn", text: "24px from the right — for items in a panel", animation: "slideIn" },
    { name: "fadeUp", text: 'data-pg-animation-duration="2000"', animation: "fadeUp", duration: 2000 },
];

/* 2 · The defaults are CSS variables — on :root for the whole page, or on
   one element as here. In JSX a custom property is a string key of style. */
export const VARIABLES: CardProps[] = [
    { name: "default", text: "700ms · cubic-bezier(0.16, 1, 0.3, 1)", animation: "fadeUp" },
    {
        name: "linear",
        text: "--pg-animation-easing · --pg-animation-duration",
        animation: "fadeUp",
        style: { "--pg-animation-easing": "linear", "--pg-animation-duration": "1200ms" } as CSSProperties,
    },
    {
        name: "delayed",
        text: "--pg-animation-delay: 400ms",
        animation: "fadeUp",
        style: { "--pg-animation-delay": "400ms" } as CSSProperties,
    },
];

/* 3 · Stagger: the same keyframe with a growing delay. */
export function Stagger({ steps = [0, 100, 200, 300, 400] }: { steps?: number[] }) {
    return (
        <ul className="list">
            {steps.map((delay) => (
                <li key={delay} data-pg-animation="fadeUp" data-pg-animation-delay={delay}>
                    delay {delay}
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
    { name: "pop", text: "a keyframe of the page's own", animation: "pop", accent: true },
    { name: "pop", text: "delay 120", animation: "pop", delay: 120, accent: true },
    { name: "pop", text: "delay 240", animation: "pop", delay: 240, accent: true },
];

/* 5 · data-pg-animation-repeat: it plays every time it comes back. */
export const REPLAY: CardProps[] = [
    { name: "fadeUp", text: "repeat", animation: "fadeUp", repeat: true },
    { name: "pop", text: "repeat", animation: "pop", repeat: true, delay: 120 },
];

/* 6 · Added later — like a list that arrives from a fetch. Nothing to call:
   the new cards are picked up on their own. */
export function AddedLater() {
    const [count, setCount] = useState(0);
    return (
        <>
            <button type="button" onClick={() => setCount((n) => n + 1)}>
                Add a card
            </button>
            <div className="grid added">
                {Array.from({ length: count }, (_, i) => (
                    <Card key={i} name={`card ${i + 1}`} text="added after load" animation="fadeUp" />
                ))}
            </div>
        </>
    );
}

/*
 * 7 · A panel that fades in place. It never leaves the viewport, so it is
 * tied to the panel's own open class instead — the README's "Replaying":
 *
 *   .panel { transition: opacity 0.2s; }
 *   .panel:not(.is-open) { opacity: 0; }
 *   .panel:not(.is-open) [data-pg-animation] { animation-name: none; }
 */
export function Panel() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen((o) => !o)}>
                Toggle panel
            </button>
            <div className={open ? "panel is-open" : "panel"}>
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
export default function Example() {
    return (
        <>
            <Animation />
            <header className="bar">animation</header>
            <main>
                <section className="hero">
                    <h1 data-pg-animation="fadeDown">Play a keyframe when it comes into view.</h1>
                    <p className="lead" data-pg-animation="fade" data-pg-animation-delay={250}>
                        Every effect on this page is one attribute: <code>data-pg-animation</code>. Scroll down.
                    </p>
                </section>

                <h2>Built-in keyframes</h2>
                <p className="note">Named by the direction of travel.</p>
                <Cards cards={BUILT_IN} />

                <h2>Variables</h2>
                <p className="note">
                    Change the defaults with CSS variables — on <code>:root</code> for the whole page, or on one
                    element as here.
                </p>
                <Cards cards={VARIABLES} />

                <h2>Stagger</h2>
                <p className="note">
                    The same keyframe with a growing <code>data-pg-animation-delay</code>.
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
                    Elements added after the page loaded — a new route, a loaded list — are picked up on their own and
                    play like the rest.
                </p>
                <AddedLater />

                <h2>A panel that fades in place</h2>
                <p className="note">It never leaves the viewport, so it is tied to the panel&apos;s own open class instead.</p>
                <Panel />

                <h2>Also</h2>
                <ul className="tips">
                    <li>
                        With <em>reduce motion</em> turned on in your system settings, nothing here is hidden and nothing
                        moves.
                    </li>
                    <li>Without JavaScript, every element is simply visible.</li>
                    <li>Smooth-scrolling libraries that move the real page (Lenis) work as they are.</li>
                </ul>
            </main>
        </>
    );
}
