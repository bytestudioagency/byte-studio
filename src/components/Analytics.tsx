"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { bookingUrl, startAnalytics, track } from "@/lib/analytics";
import { site } from "@/lib/site";

const DWELL_MS = 1000; // a section counts as viewed after this long, so jumping past it on the way to #pricing doesn't

/** Page views, section views and lead clicks. One listener covers the whole site, so new buttons are tracked for free. */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    startAnalytics();
    // Capture phase: runs before the browser follows the link and before React updates the FAQ.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    document.addEventListener("copy", onCopy);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
      document.removeEventListener("copy", onCopy);
    };
  }, []);

  useEffect(() => {
    track("$pageview");

    const timers = new Map<Element, number>();
    // The margins shrink the viewport to its middle line, so exactly one section is "in view" at a time.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          window.clearTimeout(timers.get(target));
          if (!isIntersecting) continue;
          timers.set(
            target,
            window.setTimeout(() => {
              observer.unobserve(target);
              track("section_viewed", { section: target.id });
            }, DWELL_MS),
          );
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("section[id]").forEach((s) => observer.observe(s));
    return () => {
      observer.disconnect();
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [pathname]);

  return null;
}

/** Where on the page a click happened: the section id, or nav / footer. */
function placeOf(el: Element) {
  if (el.closest("header, #mobile-menu")) return "nav";
  if (el.closest("footer")) return "footer";
  return el.closest("section[id]")?.id ?? "page";
}

function onClick(e: MouseEvent) {
  if (e.type === "auxclick" && e.button !== 1) return; // middle click opens a tab; right click doesn't
  if (!(e.target instanceof Element)) return;

  const question = e.target.closest('button[aria-controls^="faq-"][aria-expanded="false"]');
  if (question) return track("faq_opened", { question: question.textContent?.trim() });

  const link = e.target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  const props = {
    location: placeOf(link),
    label: link.getAttribute("aria-label") ?? link.textContent?.trim(),
    plan: link.closest<HTMLElement>("[data-plan]")?.dataset.plan,
  };

  if (site.bookingUrl && link.href.startsWith(site.bookingUrl)) {
    link.href = bookingUrl();
    track("booking_clicked", props);
  } else if (link.protocol === "mailto:") {
    track("email_clicked", props);
  } else if (link.hash === "#contact") {
    track("cta_clicked", props);
  } else if (link.protocol.startsWith("http") && link.origin !== location.origin) {
    track("outbound_clicked", { ...props, url: link.href });
  }
}

/** Many people copy the address instead of clicking it. */
function onCopy() {
  if (site.email && document.getSelection()?.toString().includes(site.email)) track("email_copied");
}
