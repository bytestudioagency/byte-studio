"use client";

import { useInView } from "motion/react";
import { useRef, useState } from "react";
import { container, productsSection } from "@/lib/site";
import { AgencyScene } from "./AgencyScene";
import { CableRun, useReduced } from "./Cable";
import { CamoraScene } from "./CamoraScene";
import { Button, SectionHead } from "./ui";

/**
 * Software the studio owns and runs. One cable runs through the whole section: the visitor plugs it in at
 * Camora, it carries a client through AgencyTrack, and it ends by lighting up the "Start building" button.
 */
export function Products() {
  const reduced = useReduced();
  const [plugged, setPlugged] = useState<boolean | null>(null);
  const powered = plugged ?? reduced;

  const end = useRef<HTMLDivElement>(null);
  const arrived = useInView(end, { margin: "0px 0px -30% 0px" });
  const lit = powered && (arrived || reduced);

  return (
    <section id="products" className="-scroll-mt-8 overflow-x-clip pt-28 pb-8 md:-scroll-mt-12 md:pt-44 md:pb-12 lg:-scroll-mt-30 lg:pt-56 lg:pb-4">
      <div className={container}>
        <SectionHead title={productsSection.title} accent={productsSection.accent} body={productsSection.body} />

        <div className="mt-14 md:mt-20">
          <CamoraScene connected={powered} onChange={setPlugged} />
        </div>

        <div className="relative pt-24 lg:pt-40">
          <CableRun powered={powered} className="inset-y-0 left-[78%] hidden lg:block" />
          <AgencyScene powered={powered} />
          <div className="lg:h-32" />
        </div>

        <div ref={end} className="relative max-lg:pl-10">
          {/* On phones the cable runs down the left edge, then turns into the button. */}
          <span
            aria-hidden
            className={`absolute top-0 bottom-[1.5rem] left-[8px] w-8 rounded-bl-2xl border-b-[3px] border-l-[3px] transition-colors duration-700 lg:hidden ${
              lit ? "border-lime" : "border-zinc-800"
            }`}
          />
          <p className="max-w-xl text-4xl leading-[1.05] font-medium tracking-[-0.03em] text-balance md:text-5xl">
            {productsSection.closing}
          </p>
          <div className="relative mt-8 w-max lg:absolute lg:top-0 lg:left-[78%] lg:mt-0 lg:-translate-x-1/2">
            <div
              className={`rounded-full transition-shadow duration-700 ease-spring motion-reduce:transition-none ${
                lit ? "shadow-[0_0_70px_rgba(198,255,58,0.5)]" : ""
              }`}
            >
              <Button href="#contact">Start building</Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
