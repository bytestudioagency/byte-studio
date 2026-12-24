"use client";

import { PlugsConnectedIcon, PlugsIcon } from "@phosphor-icons/react";
import { animate, m, useInView, useMotionValue, useTransform } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { products } from "@/lib/site";
import { CableRun, useReduced } from "./Cable";
import { ProductCopy } from "./ProductCopy";

const product = products.camora;
const AUTO_CONNECT_MS = 3000;
const PAUSE_MS = 180; // a gap this long between scroll events counts as stopping
const LAPTOP_BOTTOM = 0.78; // share of the scene's height, on both layouts roughly where the laptop ends

type Point = { x: number; y: number };
type Layout = {
  w: number;
  h: number;
  phone: Point & { w: number };
  laptop: Point & { w: number };
  /** Where the plug's tip lies when loose, and where it ends up. */
  rest: Point;
  port: Point;
  scale: number;
  draggable: boolean;
};

// Everything in a stage is placed in these units, so the devices and the cable share one coordinate system.
const WIDE: Layout = {
  w: 1200,
  h: 730,
  phone: { x: 70, y: 190, w: 212 },
  laptop: { x: 520, y: 222, w: 630 },
  rest: { x: 440, y: 652 },
  port: { x: 536, y: 559 },
  scale: 1,
  draggable: true,
};
const TALL: Layout = {
  w: 360,
  h: 620,
  phone: { x: 8, y: 56, w: 150 },
  laptop: { x: 62, y: 418, w: 290 },
  rest: { x: 40, y: 500 },
  port: { x: 71, y: 575 },
  scale: 0.55,
  draggable: false,
};

const PHONE_RATIO = 1346 / 640;
const PLUG = 58; // from the plug's tip back to where the cable joins it

function Stage({
  layout: l,
  connected,
  onConnect,
  onTouch,
  className = "",
}: {
  layout: Layout;
  connected: boolean;
  onConnect: () => void;
  onTouch: () => void;
  className?: string;
}) {
  const reduced = useReduced();
  const svg = useRef<SVGSVGElement>(null);
  const grab = useRef<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const x = useMotionValue(l.rest.x);
  const y = useMotionValue(l.rest.y);

  const from = { x: l.phone.x + l.phone.w / 2, y: l.phone.y + l.phone.w * PHONE_RATIO - 4 };
  const cable = useTransform(() => {
    const end = { x: x.get() - PLUG * l.scale, y: y.get() };
    const slack = 90 * l.scale;
    return `M ${from.x} ${from.y} C ${from.x} ${from.y + slack}, ${end.x - slack * 1.3} ${end.y}, ${end.x} ${end.y}`;
  });

  const settle = (to: Point) => {
    const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 24 };
    animate(x, to.x, spring);
    animate(y, to.y, spring);
  };

  useEffect(() => {
    const to = connected ? l.port : l.rest;
    const spring = reduced ? { duration: 0 } : { type: "spring" as const, stiffness: 260, damping: 24 };
    const a = animate(x, to.x, spring);
    const b = animate(y, to.y, spring);
    return () => {
      a.stop();
      b.stop();
    };
  }, [connected, reduced, l, x, y]);

  const toStage = (e: PointerEvent): Point => {
    const box = svg.current!.getBoundingClientRect();
    return { x: ((e.clientX - box.left) / box.width) * l.w, y: ((e.clientY - box.top) / box.height) * l.h };
  };

  const release = () => {
    grab.current = null;
    setDragging(false);
  };

  const onPointerDown = (e: PointerEvent<SVGGElement>) => {
    if (connected || e.button !== 0) return;
    const p = toStage(e);
    grab.current = { x: p.x - x.get(), y: p.y - y.get() };
    e.currentTarget.setPointerCapture(e.pointerId);
    x.stop();
    y.stop();
    setDragging(true);
    onTouch();
  };

  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    if (!grab.current || connected) return;
    const p = toStage(e);
    const next = {
      x: Math.min(l.w, Math.max(PLUG, p.x - grab.current.x)),
      y: Math.min(l.h - 10, Math.max(20, p.y - grab.current.y)),
    };
    x.set(next.x);
    y.set(next.y);
    // Close enough: the port pulls it in.
    if (Math.hypot(next.x - l.port.x, next.y - l.port.y) < 44) {
      release();
      onConnect();
    }
  };

  const onPointerUp = () => {
    if (!grab.current) return;
    release();
    settle(connected ? l.port : l.rest);
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  const fade = "transition-opacity duration-500 motion-reduce:transition-none";

  return (
    <div onDragStart={(e) => e.preventDefault()} className={`relative select-none ${className}`} style={{ aspectRatio: `${l.w} / ${l.h}` }}>
      {/* Phone: its real "Not connected" screen, then the live camera. */}
      <div
        className="absolute overflow-hidden rounded-[2.2cqw] bg-black p-[0.5cqw] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/25 max-lg:rounded-[5.5cqw] max-lg:p-[1.2cqw]"
        style={{ left: pct(l.phone.x, l.w), top: pct(l.phone.y, l.h), width: pct(l.phone.w, l.w) }}
      >
        <div className="relative overflow-hidden rounded-[1.8cqw] max-lg:rounded-[4.5cqw]">
          <Image
            src="/products/camora-phone-idle.webp"
            alt={connected ? "" : "Camora on an Android phone, not connected yet"}
            width={640}
            height={1346}
            sizes="(min-width: 1024px) 15rem, 40vw"
            className="h-auto w-full"
          />
          <Image
            src="/products/camora-phone.webp"
            alt={connected ? "Camora on an Android phone, streaming its camera live" : ""}
            width={640}
            height={1346}
            sizes="(min-width: 1024px) 15rem, 40vw"
            className={`absolute inset-0 size-full ${fade} ${connected ? "opacity-100" : "opacity-0"}`}
          />
        </div>
      </div>

      {/* Laptop: Camora's real waiting screen, then the phone's picture opening out from the port side. */}
      <div className="absolute" style={{ left: pct(l.laptop.x, l.w), top: pct(l.laptop.y, l.h), width: pct(l.laptop.w, l.w) }}>
        <div className="mx-[5%] rounded-t-[1.4cqw] bg-zinc-900 p-[0.8cqw] ring-1 ring-white/20 max-lg:rounded-t-[2.4cqw] max-lg:p-[1.4cqw]">
          <div className="relative aspect-video overflow-hidden rounded-[0.6cqw] bg-black">
            <Image
              src="/products/camora-waiting.webp"
              alt={connected ? "" : "Laptop video call showing: Waiting for your phone"}
              fill
              sizes="(min-width: 1024px) 36rem, 75vw"
              className="object-cover"
            />
            <Image
              src="/products/camora-call.webp"
              alt={connected ? "The phone's picture, live on the laptop" : ""}
              fill
              loading="eager" // fully clipped until connected, so lazy loading would only start at that moment
              sizes="(min-width: 1024px) 36rem, 75vw"
              className={`object-cover transition-[clip-path] ease-spring motion-reduce:transition-none ${
                connected ? "delay-300 duration-1000 [clip-path:circle(150%_at_0%_100%)]" : "duration-500 [clip-path:circle(0%_at_0%_100%)]"
              }`}
            />
          </div>
        </div>
        <div className="relative h-[1.7cqw] rounded-b-[1.4cqw] bg-gradient-to-b from-zinc-600 to-zinc-800 shadow-[0_40px_70px_-15px_rgba(0,0,0,0.95)] max-lg:h-[3cqw]">
          <span className="absolute inset-x-[42%] top-0 h-[35%] rounded-b-full bg-zinc-900/70" />
        </div>
      </div>

      <svg ref={svg} viewBox={`0 0 ${l.w} ${l.h}`} aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
        <m.path d={cable} fill="none" stroke="#3f3f46" strokeWidth={9 * l.scale} strokeLinecap="round" />
        <m.path
          d={cable}
          fill="none"
          stroke="#c6ff3a"
          strokeWidth={4 * l.scale}
          strokeLinecap="round"
          initial={false}
          animate={{ pathLength: connected ? 1 : 0, opacity: connected ? 1 : 0 }}
          transition={reduced ? { duration: 0 } : { duration: connected ? 0.6 : 0.2 }}
          style={{ filter: "drop-shadow(0 0 6px rgba(198,255,58,0.7))" }}
        />
        {/* Pulsing ring around the port while there's a plug to put in it. */}
        {!connected && l.draggable && (
          <circle
            cx={l.laptop.x}
            cy={l.port.y}
            r={dragging ? 30 : 20}
            fill="rgba(198,255,58,0.12)"
            stroke="#c6ff3a"
            strokeWidth={2}
            className="origin-center transition-[r] duration-300 [transform-box:fill-box] motion-safe:animate-pulse"
          />
        )}
        <m.g
          style={{ x, y }}
          onPointerDown={l.draggable ? onPointerDown : undefined}
          onPointerMove={l.draggable ? onPointerMove : undefined}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={l.draggable && !connected ? `pointer-events-auto touch-none ${dragging ? "cursor-grabbing" : "cursor-grab"}` : ""}
        >
          {/* Drawn with the tip at 0,0. The clear rect makes it easier to grab, and keeps the group's box fixed. */}
          <g transform={`scale(${l.scale})`}>
            <rect x={-92} y={-34} width={112} height={68} fill="transparent" />
            <rect x={-18} y={-7} width={18} height={14} rx={3} fill="#d4d4d8" className={`${fade} ${connected ? "opacity-0" : ""}`} />
            <rect x={-PLUG} y={-13} width={42} height={26} rx={7} fill="#c6ff3a" />
            <path d="M -46 -5 v 10 M -39 -5 v 10 M -32 -5 v 10" stroke="#050505" strokeOpacity={0.45} strokeWidth={2.5} strokeLinecap="round" />
          </g>
        </m.g>
      </svg>

      {l.draggable && (
        <p
          aria-hidden
          className={`pointer-events-none absolute top-[87.3%] left-[39%] text-lg text-lime ${fade} ${connected || dragging ? "opacity-0" : ""}`}
        >
          Drag the plug into the laptop
        </p>
      )}
    </div>
  );
}

/** Camora, operated by the visitor: plug the phone in and the laptop gets its picture. */
export function CamoraScene({ connected, onChange }: { connected: boolean; onChange: (connected: boolean) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  // True from the moment the stage's bottom edge rises past mid-screen, however fast the visitor scrolls or jumps.
  const stageEnd = useRef<HTMLSpanElement>(null);
  const passed = useInView(stageEnd, { margin: "99999px 0px -50% 0px" });
  const [touched, setTouched] = useState(false);
  const [unplugged, setUnplugged] = useState(false);

  // Someone scrolling straight through sees it happen: once the laptop is in view it plugs in while the name is still on
  // screen. Stopping on the scene resets the count, which leaves them time to drag the plug themselves.
  useEffect(() => {
    if (connected || unplugged) return;
    let from = 0; // depth the current stretch of scrolling began at
    let prev = 0;
    let last = 0;
    const onScroll = () => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      const now = performance.now();
      const vh = window.innerHeight;
      // How far the scene has risen past the point where the laptop is fully in view (or its top nears the nav).
      const depth = Math.max(0, Math.max(vh * 0.2, vh * 0.92 - box.height * LAPTOP_BOTTOM) - box.top);
      // A real stop resumes with a small step; a big step after a gap is only a slow frame.
      const stopped = now - last > PAUSE_MS && Math.abs(depth - prev) < 40;
      from = stopped ? depth : Math.min(from, depth);
      if (depth - from > vh * 0.1) onChange(true);
      prev = depth;
      last = now;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [connected, unplugged, onChange]);

  // Nobody should be left with a dead cable: it also plugs itself in after a short wait (unless the visitor is having a
  // go), or once they're past the scene. Only pressing "Unplug" keeps it out.
  useEffect(() => {
    if (passed && !unplugged && !connected) onChange(true);
  }, [passed, unplugged, connected, onChange]);

  useEffect(() => {
    if (!inView || touched || connected) return;
    const id = setTimeout(() => onChange(true), AUTO_CONNECT_MS);
    return () => clearTimeout(id);
  }, [inView, touched, connected, onChange]);

  const plugIn = () => {
    setUnplugged(false);
    onChange(true);
  };
  const stage = { connected, onConnect: plugIn, onTouch: () => setTouched(true) };

  return (
    <article style={{ "--accent": product.accent } as CSSProperties}>
      <div ref={ref} className="@container relative">
        <h3
          className={`text-center text-[25cqw] leading-[0.8] font-medium tracking-[-0.06em] transition-[color,text-shadow] duration-1000 ease-spring select-none motion-reduce:transition-none lg:absolute lg:inset-x-0 lg:top-0 ${
            connected ? "text-accent [text-shadow:0_0_1.2em_color-mix(in_oklab,var(--accent)_45%,transparent)]" : "text-zinc-800"
          }`}
        >
          {product.name}
        </h3>
        {/* Before the stage, so its top end is tucked behind the laptop. */}
        <CableRun powered={connected} className="top-[77%] bottom-0 left-[78%] hidden lg:block" />
        <Stage layout={WIDE} {...stage} className="hidden lg:block" />
        <Stage layout={TALL} {...stage} className="-mt-[4cqw] lg:hidden" />
        <span ref={stageEnd} aria-hidden className="absolute bottom-0 h-px w-px" />
      </div>

      <div className="relative">
        <CableRun powered={connected} className="inset-y-0 left-[78%] hidden lg:block" />
        <ProductCopy product={product}>
          <button
            type="button"
            onClick={() => {
              setTouched(true);
              setUnplugged(connected);
              onChange(!connected);
            }}
            className="inline-flex items-center gap-2.5 rounded-full bg-white/5 py-3.5 pr-6 pl-5 text-sm font-medium ring-1 ring-white/15 transition-[transform,background-color] duration-500 ease-spring hover:bg-white/10 active:scale-[0.97]"
          >
            {connected ? (
              <PlugsIcon aria-hidden className="size-5 text-lime" />
            ) : (
              <PlugsConnectedIcon aria-hidden className="size-5 text-lime" />
            )}
            {connected ? "Unplug" : "Connect"}
          </button>
        </ProductCopy>
      </div>
    </article>
  );
}
