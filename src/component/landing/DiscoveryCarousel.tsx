import { useEffect, useEffectEvent, useState, type ReactElement } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useReducedMotion } from "motion/react";

interface Props {
  title: string;
  hasMore: boolean;
  load: () => void;
  children: ReactElement[];
}
export default function DiscoveryCarousel({
  title,
  hasMore,
  load,
  children,
}: Props) {
  const reduced = useReducedMotion();
  const [viewport, api] = useEmblaCarousel({
    align: "start",
    loop: !hasMore,
    duration: reduced ? 0 : 23,
  });
  const [edges, setEdges] = useState({ prev: false, next: false });
  const prefetch = useEffectEvent(() => {
    if (hasMore) load();
  });
  useEffect(() => {
    if (!api) return;
    function update() {
      if (!api) return;
      const prev = api.canScrollPrev(),
        next = api.canScrollNext();
      setEdges((old) =>
        old.prev === prev && old.next === next ? old : { prev, next },
      );
      const last = Math.max(...api.slidesInView());
      if (last >= api.slideNodes().length - 4) prefetch();
    }
    const root = api.rootNode();
    let distance = 0,
      lastTime = 0;
    function wheel(event: WheelEvent) {
      if (
        !api ||
        event.ctrlKey ||
        Math.abs(event.deltaX) <= Math.abs(event.deltaY)
      )
        return;
      const forward = event.deltaX > 0;
      if (!(forward ? api.canScrollNext() : api.canScrollPrev())) return;
      event.preventDefault();
      if (event.timeStamp - lastTime > 160 || distance * event.deltaX < 0)
        distance = 0;
      lastTime = event.timeStamp;
      distance += event.deltaX * (event.deltaMode ? 16 : 1);
      if (Math.abs(distance) >= 35) {
        if (forward) api.scrollNext();
        else api.scrollPrev();
        distance = 0;
      }
    }
    root.addEventListener("wheel", wheel, { passive: false });
    api.on("select", update).on("reInit", update).on("slidesInView", update);
    update();
    return () => {
      root.removeEventListener("wheel", wheel);
      api
        .off("select", update)
        .off("reInit", update)
        .off("slidesInView", update);
    };
  }, [api]);

  function advance(direction: number) {
    if (!api) return;
    const step =
      api.slideNodes()[1]?.offsetLeft - api.slideNodes()[0].offsetLeft;
    const group = Math.max(1, Math.floor(api.rootNode().clientWidth / step));
    const total = api.scrollSnapList().length;
    const loop = api.internalEngine().options.loop;
    // Embla takes the shortest path in a loop. Keep small catalogs moving forward.
    const stride = loop ? Math.min(group, Math.floor(total / 2)) : group;
    const target = api.selectedScrollSnap() + direction * stride;
    api.scrollTo(
      loop
        ? (target + total) % total
        : Math.max(0, Math.min(total - 1, target)),
    );
  }
  return (
    <>
      <div className="row-heading">
        <h2>{title}</h2>
        {(edges.prev || edges.next) && (
          <div className="arrows">
            <button
              disabled={!edges.prev}
              aria-label={"Previous " + title}
              onClick={() => advance(-1)}
            >
              <CaretLeft weight="bold" />
            </button>
            <button
              disabled={!edges.next}
              aria-label={"Next " + title}
              onClick={() => advance(1)}
            >
              <CaretRight weight="bold" />
            </button>
          </div>
        )}
      </div>
      <div
        ref={viewport}
        className="viewport"
        data-prev={edges.prev}
        data-next={edges.next}
        onKeyDown={(e) => {
          if (!api || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
          e.preventDefault();
          const slides = api.slideNodes();
          const index = slides.findIndex((slide) =>
            slide.contains(e.target as Node),
          );
          const next = index + (e.key === "ArrowLeft" ? -1 : 1);
          if (hasMore && (next < 0 || next >= slides.length)) return;
          const target = (next + slides.length) % slides.length;
          api.scrollTo(Math.min(target, api.scrollSnapList().length - 1));
          slides[target]
            .querySelector<HTMLElement>("a,button")
            ?.focus({ preventScroll: true });
        }}
      >
        <div className="rail">
          {children.map((child) => (
            <div key={child.key}>{child}</div>
          ))}
        </div>
      </div>
    </>
  );
}
