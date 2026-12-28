"use client";

import { m, useInView, useMotionValueEvent, useScroll } from "motion/react";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { agencyStops, products } from "@/lib/site";
import { CABLE_LINE, CableRun, useReduced } from "./Cable";
import { ProductCopy } from "./ProductCopy";
import { EASE } from "./ui";

const product = products.agencytrack;
const STOP_H = 136; // px between stops on the cable
const LAST = agencyStops.length - 1;

/** AgencyTrack: one client ticket rides the cable from lead to paid as the page scrolls. */
export function AgencyScene({ powered }: { powered: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReduced();
  const [reached, setReached] = useState<number | null>(null);
  const stop = reached ?? (reduced ? LAST : 0);
  // The dashboard wakes up at "Project". Below lg the stops sit under it, so by then the name would be off screen: there it
  // wakes as the name reaches mid-screen instead. The marker is hidden on lg, so this stays false there.
  const wake = useRef<HTMLSpanElement>(null);
  const awake = useInView(wake, { margin: "99999px 0px -50% 0px" });
  const open = stop >= 1 || awake;
  const ticket = agencyStops[stop];

  const { scrollYProgress } = useScroll({ target: track, offset: [`start ${CABLE_LINE}`, `end ${CABLE_LINE}`] });
  const passed = useRef(0);
  useMotionValueEvent(scrollYProgress, "change", () => {
    if (reduced || !track.current) return;
    // The last dot the current has touched, measured on screen so it's exact at every size.
    const line = window.innerHeight * CABLE_LINE;
    const dots = [...track.current.querySelectorAll("[data-dot]")];
    const next = Math.max(0, dots.filter((d) => d.getBoundingClientRect().top <= line).length - 1);
    // Only when the scroll crosses into another stop, so a clicked stop holds until then.
    if (next !== passed.current) {
      passed.current = next;
      setReached(next);
    }
  });

  return (
    <article style={{ "--accent": product.accent } as CSSProperties}>
      <div className="@container relative">
        <span ref={wake} aria-hidden className="absolute top-0 h-px w-px lg:hidden" />
        <h3
          className={`text-center text-[17.5cqw] leading-[0.95] font-medium tracking-[-0.06em] transition-[color,text-shadow] duration-1000 ease-spring select-none motion-reduce:transition-none ${
            open ? "text-accent [text-shadow:0_0_1.2em_color-mix(in_oklab,var(--accent)_45%,transparent)]" : "text-zinc-800"
          }`}
        >
          {product.name}
        </h3>
      </div>

      <div className="relative -mt-[3vw] lg:-mt-10">
        {/* The dashboard leans back until it wakes up, then faces you. */}
        <div className="[perspective:1600px] lg:absolute lg:top-0 lg:left-0 lg:w-[70%]">
          <Image
            src="/products/agencytrack.webp"
            alt="AgencyTrack dashboard with monthly revenue, today's calls and tasks"
            width={1916}
            height={1272}
            sizes="(min-width: 1024px) 53rem, 100vw"
            className={`h-auto w-full rounded-xl shadow-[0_50px_100px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/15 transition-[transform,filter] duration-1000 ease-spring motion-reduce:transition-none lg:rounded-2xl ${
              open ? "brightness-100" : "[transform:rotateX(16deg)_rotateY(9deg)_scale(0.96)] brightness-[0.55]"
            }`}
          />
        </div>

        <div ref={track} className="relative mt-10 lg:mt-0 lg:pt-6">
          <CableRun powered={powered} className="inset-y-0 left-[8px] lg:hidden" />
          <ol className="lg:ml-[calc(78%-8px)]">
            {agencyStops.map((s, i) => {
              const lit = powered && i <= stop;
              return (
                <li key={s.stop} style={{ height: STOP_H }}>
                  <button
                    type="button"
                    onClick={() => setReached(i)}
                    aria-current={i === stop ? "step" : undefined}
                    className={`relative -my-2 py-2 pl-7 text-left text-lg transition-colors duration-500 hover:text-white lg:pl-9 lg:text-2xl lg:tracking-[-0.02em] ${
                      i === stop ? "text-white" : "text-fog"
                    }`}
                  >
                    <span
                      data-dot
                      aria-hidden
                      className={`absolute top-1/2 left-[1.5px] size-4 -translate-y-1/2 rounded-full ring-[3px] transition-[background-color,box-shadow] duration-500 ${
                        lit ? "bg-ink shadow-[0_0_18px_rgba(198,255,58,0.6)] ring-lime" : "bg-ink ring-zinc-700"
                      }`}
                    />
                    {s.stop}
                  </button>
                </li>
              );
            })}
          </ol>

          <m.div
            initial={false}
            animate={{ y: stop * STOP_H }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 22 }}
            className="absolute top-0 right-0 left-[6.75rem] lg:top-3 lg:right-[calc(22%+2rem)] lg:left-auto lg:w-80"
          >
            <div className="relative rounded-2xl bg-zinc-100 p-5 text-ink shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9)]">
              {/* Lead that ties the ticket to its stop. */}
              <span aria-hidden className="absolute top-6 -right-6 hidden h-[3px] w-6 bg-lime lg:block" />
              <m.div
                key={stop}
                className="relative"
                initial={reduced || reached === null ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="text-sm text-zinc-600">{ticket.title}</p>
                <p className="mt-1 text-3xl font-medium tracking-[-0.03em] tabular-nums">{ticket.value}</p>
                {ticket.progress && (
                  <span aria-hidden className="mt-2 block h-1.5 overflow-hidden rounded-full bg-zinc-300">
                    <span className="block h-full rounded-full bg-emerald-600" style={{ width: `${ticket.progress}%` }} />
                  </span>
                )}
                <p className="mt-2 text-sm text-zinc-600">{ticket.detail}</p>
                {/* On phones the amount fills the card, so the stamp is smaller and sits in the top corner. */}
                {ticket.paid && (
                  <m.span
                    aria-hidden
                    style={{ y: "-50%" }}
                    initial={reduced ? false : { opacity: 0, scale: 2, rotate: -24 }}
                    animate={{ opacity: 1, scale: 1, rotate: -10 }}
                    transition={{ duration: 0.4, delay: 0.25, ease: EASE }}
                    className="absolute top-2.5 -right-2.5 rounded-md border-2 border-emerald-700 px-1.5 text-sm font-bold tracking-wide text-emerald-700 sm:top-1/2 sm:right-2 sm:rounded-lg sm:border-[3px] sm:px-3 sm:py-1 sm:text-2xl"
                  >
                    PAID
                  </m.span>
                )}
              </m.div>
            </div>
          </m.div>
        </div>
      </div>

      <div className="relative max-lg:pb-20 max-lg:pl-10">
        <CableRun powered={powered} className="inset-y-0 left-[8px] lg:hidden" />
        <ProductCopy product={product} />
      </div>
    </article>
  );
}
