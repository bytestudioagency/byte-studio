import type { ReactNode } from "react";
import type { products } from "@/lib/site";
import { Arrow, Reveal } from "./ui";

type Product = (typeof products)[keyof typeof products];

/** The words under a product scene. Keeps clear of the cable, which runs at 78% on desktop. */
export function ProductCopy({ product, children }: { product: Product; children?: ReactNode }) {
  return (
    <Reveal className="grid gap-8 pt-10 lg:w-[72%] lg:grid-cols-2 lg:gap-12 lg:pt-14">
      <div>
        <p className="max-w-md text-3xl leading-[1.1] tracking-[-0.03em] text-balance md:text-4xl">{product.pitch}</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          {children}
          <a
            href={product.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 py-3 text-sm text-accent transition-opacity duration-300 ease-spring hover:opacity-70"
          >
            Visit {product.name} <Arrow />
          </a>
        </div>
      </div>
      <ul className="space-y-2.5 leading-relaxed text-fog lg:pt-1.5">
        {product.facts.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
    </Reveal>
  );
}
