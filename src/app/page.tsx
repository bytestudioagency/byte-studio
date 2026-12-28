import type { Metadata } from "next";
import { JsonLd, homeJsonLd } from "@/components/JsonLd";
import { Faq } from "@/components/Faq";
import { Hero } from "@/components/Hero";
import { Marquee } from "@/components/Marquee";
import { Nav } from "@/components/Nav";
import { Products } from "@/components/Products";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { WhyPoints } from "@/components/WhyPoints";
import { WhyUs } from "@/components/WhyUs";
import { Contact, Footer, Pricing, Process, Work } from "@/components/Sections";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <Nav />
      <main>
        <Hero />
        <Work />
        <WhyPoints />
        <Services />
        <Marquee />
        <Products />
        <Process />
        <WhyUs />
        <Testimonials />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
