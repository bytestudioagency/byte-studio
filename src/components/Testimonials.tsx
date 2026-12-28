"use client";

import Image from "next/image";
import Link from "next/link";
import { m, useInView } from "motion/react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { container, testimonials, testimonialsSection } from "@/lib/site";
import { useReduced } from "./Cable";
import { Arrow, EASE, SectionHead } from "./ui";

/**
 * Client quotes, each printed on something from that client's own business: a news clipping, a booking
 * ticket, a tax invoice and an appointment card. The papers drop onto the page as they scroll in, then a
 * lime highlighter runs over the line worth remembering. Hovering straightens a paper and lifts it.
 *
 * Below lg the papers run down one column, pinned up like notes on a soft board: each swings from its pin.
 *
 * The paper shapes (torn edge, ticket notches), the highlighter and the pins live in globals.css.
 */

const label = "font-mono text-[10px] tracking-[0.16em] uppercase";

/** A quote (or part of one) with its key phrase under the highlighter. */
function Marked({ text, mark }: { text: string; mark: string }) {
  const at = text.indexOf(mark);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="highlighter">{mark}</mark>
      {text.slice(at + mark.length)}
    </>
  );
}

/** Splits a quote after its first sentence, so a paper can set that sentence as its headline. */
function split(quote: string) {
  const end = quote.indexOf(". ") + 1;
  return [quote.slice(0, end), quote.slice(end + 1)];
}

/** Drops a paper onto the page, holds its resting tilt, and lifts it on hover. */
function Paper({
  tilt,
  pin,
  delay = 0,
  className = "",
  children,
}: {
  tilt: number;
  /** Top corner the push pin goes in below lg. */
  pin: "left" | "right";
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  // A paper pinned by one corner sags on the other side.
  const hang = pin === "left" ? Math.abs(tilt) : -Math.abs(tilt);
  const reduced = useReduced();
  const landed = useInView(ref, { once: true, margin: "0px 0px -22% 0px" });
  return (
    // The figure itself never moves, so the hover area stays put while the paper tilts inside it.
    <figure ref={ref} data-landed={landed || undefined} className={`group relative hover:z-20 focus-within:z-20 ${className}`}>
      <m.div
        initial={{ opacity: 0, y: -70, scale: 1.12, rotate: tilt * 4 }}
        animate={landed ? { opacity: 1, y: 0, scale: 1, rotate: 0 } : undefined}
        transition={reduced ? { duration: 0 } : { duration: 0.8, delay, ease: EASE, opacity: { duration: 0.3, delay } }}
      >
        <div
          data-pin={pin}
          style={{ "--tilt": `${tilt}deg`, "--hang": `${hang}deg` } as CSSProperties}
          className="pinned rotate-[calc(var(--hang)*0.5)] drop-shadow-[0_24px_28px_rgba(0,0,0,0.55)] transition-[rotate,translate] duration-500 ease-spring group-focus-within:rotate-0 group-hover:-translate-y-2 group-hover:rotate-0 motion-reduce:group-hover:translate-y-0 sm:rotate-(--hang) lg:rotate-(--tilt)"
        >
          {children}
          <span aria-hidden className="push-pin lg:hidden" />
        </div>
      </m.div>
    </figure>
  );
}

/** Link to the case study. Its hit area covers the whole paper. */
function CaseLink({ id, company, className = "" }: { id: string; company: string; className?: string }) {
  return (
    <Link
      href={`/portfolio/${id}`}
      className={`inline-flex items-center gap-1.5 text-sm font-medium whitespace-nowrap outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-8 focus-visible:after:outline-ink ${className}`}
    >
      See case study
      <span className="sr-only"> for {company}</span>
      <Arrow className="transition-transform duration-500 ease-spring group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}

/* ------------------------------ Turant: news clipping ------------------------------ */

function Clipping() {
  const t = testimonials.turant;
  const [headline, story] = split(t.quote);
  return (
    <div className="relative bg-[#e4e2dc] p-5 text-ink sm:p-8">
      <div className="flex items-center justify-between bg-[#a92126] px-4 pt-2 pb-2.5 text-white sm:px-5">
        <span className="font-serif text-4xl leading-none sm:text-5xl">{t.company}</span>
        <span className={label}>{t.kind}</span>
      </div>
      <div aria-hidden className="mt-1.5 h-[3px] border-y border-ink/70" />

      <blockquote className="mt-6">
        <p className="font-serif text-[2rem] leading-[1.04] tracking-[-0.01em] text-balance sm:text-5xl">
          “<Marked text={headline} mark={t.mark} />
        </p>
        <p className="mt-6 gap-8 border-t border-ink/25 pt-5 leading-relaxed text-pretty text-ink/80 sm:columns-2 sm:[column-rule:1px_solid_rgba(5,5,5,0.2)]">
          {story}”
        </p>
      </blockquote>

      <figcaption className="mt-6 flex items-center justify-between gap-4 border-t border-ink/25 pt-4">
        <cite className="font-medium not-italic">{t.company}</cite>
        <CaseLink id={t.project} company={t.company} className="text-[#96191e]" />
      </figcaption>
    </div>
  );
}

/* ------------------------------ Stay Finder: booking ticket ------------------------------ */

/** The ticket's tear-off stub: the guest's journey, each step inking in once the ticket has landed. */
function Stub() {
  return (
    <div
      aria-hidden
      className="flex h-24 items-center justify-between bg-[#f59a23] px-6 text-2xl font-semibold tracking-[-0.04em] text-ink sm:h-auto sm:w-44 sm:shrink-0 sm:flex-col sm:items-start sm:justify-center sm:gap-2 sm:text-4xl"
    >
      {["Browse", "Book", "Pay"].map((step, i) => (
        <span
          key={step}
          style={{ transitionDelay: `${0.8 + i * 0.35}s` }}
          className="opacity-25 transition-opacity duration-500 ease-spring group-data-landed:opacity-100"
        >
          {step}
        </span>
      ))}
    </div>
  );
}

function Ticket() {
  const t = testimonials.stayfinder;
  return (
    <div className="ticket relative flex flex-col sm:flex-row">
      <div className="flex-1 bg-[#fdf3e1] p-6 text-ink sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <Image src="/companies/stayfinder.svg" alt="" width={888} height={185} unoptimized className="h-6 w-auto sm:h-7" />
          <span className={`${label} text-ink/65`}>{t.kind}</span>
        </div>
        <blockquote className="mt-6 text-lg leading-snug font-medium tracking-[-0.015em] text-pretty sm:text-xl sm:leading-snug">
          <p>
            “<Marked text={t.quote} mark={t.mark} />”
          </p>
        </blockquote>
        <figcaption className="mt-6 flex items-center justify-between gap-4">
          <cite className="font-medium not-italic">{t.company}</cite>
          <CaseLink id={t.project} company={t.company} className="text-[#1d4487]" />
        </figcaption>
      </div>
      <Stub />
    </div>
  );
}

/* ------------------------------ Apna Store: tax invoice ------------------------------ */

function Invoice() {
  const t = testimonials.apna;
  const lines = t.quote.split(/(?<=\.) /);
  return (
    <div className="torn relative bg-[#fafaf7] px-6 pt-7 pb-12 text-ink sm:px-8 sm:pt-9">
      <div className="flex items-start justify-between gap-4">
        <span className="text-3xl leading-none font-semibold tracking-[-0.04em]">{t.company}</span>
        <span className={`${label} pt-1 text-ink/65`}>Tax invoice</span>
      </div>

      <blockquote className="mt-8 border-t-2 border-ink">
        {lines.map((line, i) => (
          <p key={line} className="flex gap-4 border-b border-dashed border-ink/30 py-4 font-mono text-[13px] leading-relaxed sm:text-sm sm:leading-relaxed">
            <span aria-hidden className="text-ink/60 select-none">
              {i + 1}
            </span>
            <span>
              <Marked text={line} mark={t.mark} />
            </span>
          </p>
        ))}
      </blockquote>

      <figcaption className="mt-6 flex items-end justify-between gap-4">
        <cite className="not-italic">
          <span className="block font-medium">{t.person}</span>
          <span className="block text-sm text-ink/65">{t.company}</span>
        </cite>
        <CaseLink id={t.project} company={t.company} />
      </figcaption>
    </div>
  );
}

/* ------------------------------ Keanas Clinic: appointment card ------------------------------ */

function AppointmentCard() {
  const t = testimonials.keanas;
  return (
    <div className="relative rounded-[1.75rem] bg-[#f8d5df] p-6 text-[#5c0f2b] sm:p-8">
      <div className="flex items-center justify-between gap-4">
        {/* The clip trims a stray mark from the corner of the source file. */}
        <Image src="/companies/keanas.png" alt="" width={496} height={503} sizes="80px" className="h-20 w-auto [clip-path:polygon(0_0,100%_0,100%_80%,78%_100%,0_100%)]" />
        <span className={label}>Appointment card</span>
      </div>
      <blockquote className="mt-6 text-lg leading-snug tracking-[-0.01em] text-pretty sm:text-xl sm:leading-snug">
        <p>
          “<Marked text={t.quote} mark={t.mark} />”
        </p>
      </blockquote>
      <figcaption className="mt-6 flex items-end justify-between gap-4 border-t border-[#5c0f2b]/25 pt-4">
        <cite className="not-italic">
          <span className="block font-medium">{t.person}</span>
          <span className="block text-sm text-[#5c0f2b]/80">{t.company}</span>
        </cite>
        <CaseLink id={t.project} company={t.company} />
      </figcaption>
    </div>
  );
}

/* ------------------------------------ Section ------------------------------------ */

export function Testimonials() {
  return (
    <section id="testimonials" className="overflow-x-clip pt-20 pb-4 md:pt-32 md:pb-6 lg:-scroll-mt-14 lg:pt-40 lg:pb-8">
      <div className={container}>
        <SectionHead title={testimonialsSection.title} accent={testimonialsSection.accent} />

        {/* Two loose piles on desktop; below lg, one column that leans left and right. */}
        <div className="mt-14 flex flex-col gap-10 md:mt-20 lg:flex-row lg:items-start lg:gap-8">
          <div className="flex flex-col gap-10 lg:w-[57%] lg:gap-8">
            <Paper tilt={-1.6} pin="right" className="w-full max-w-2xl lg:max-w-none">
              <Clipping />
            </Paper>
            <Paper tilt={1.4} pin="left" delay={0.1} className="z-10 w-full max-w-2xl self-end lg:-mt-10 lg:w-[96%] lg:max-w-none lg:translate-x-6">
              <Ticket />
            </Paper>
          </div>
          <div className="flex flex-col gap-10 lg:mt-14 lg:flex-1 lg:gap-8">
            <Paper tilt={2.2} pin="right" delay={0.15} className="w-full max-w-md lg:max-w-none">
              <Invoice />
            </Paper>
            <Paper tilt={-2.4} pin="left" delay={0.1} className="z-10 w-full max-w-md self-end lg:-mt-3 lg:max-w-none">
              <AppointmentCard />
            </Paper>
          </div>
        </div>
      </div>
    </section>
  );
}
