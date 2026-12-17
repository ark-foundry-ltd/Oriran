import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

const nodes = [
  { x: 369, y: 67, r: 11, o: 0.35 }, { x: 388, y: 133, r: 11, o: 0.35 },
  { x: 571, y: 145, r: 12, o: 0.45 }, { x: 882, y: 59, r: 13, o: 0.8 },
  { x: 808, y: 146, r: 13, o: 0.8 }, { x: 721, y: 211, r: 11, o: 0.8 },
  { x: 499, y: 220, r: 11, o: 0.35 }, { x: 600, y: 272, r: 11, o: 0.45 },
  { x: 314, y: 267, r: 10, o: 0.35 }, { x: 323, y: 343, r: 8, o: 0.3 },
  { x: 460, y: 406, r: 10, o: 0.3 }, { x: 600, y: 441, r: 11, o: 0.35 },
  { x: 692, y: 437, r: 12, o: 0.4 }, { x: 937, y: 313, r: 13, o: 0.75 },
  { x: 1008, y: 423, r: 13, o: 0.75 },
];

const edges: [number, number][] = [
  [0, 1], [1, 2], [2, 6], [2, 4], [2, 11], [4, 3], [4, 5], [5, 7],
  [6, 7], [6, 8], [6, 10], [8, 7], [8, 9], [7, 13], [5, 12], [13, 14],
];

function NetworkBackground() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 480"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full text-tet-clr"
    >
      <defs>
        <pattern id="grid" width="75" height="75" patternUnits="userSpaceOnUse">
          <path d="M75 0H0V75" fill="none" stroke="currentColor" strokeOpacity="0.06" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grid)" />
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={nodes[a].x} y1={nodes[a].y}
          x2={nodes[b].x} y2={nodes[b].y}
          stroke="currentColor" strokeOpacity="0.35" strokeWidth="1"
        />
      ))}
      {nodes.map((n, i) => (
        <circle key={i} cx={n.x} cy={n.y} r={n.r} fill="currentColor" fillOpacity={n.o} />
      ))}
    </svg>
  );
}

export default function HeroPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-pry-clr text-tet-clr">
        <NetworkBackground />

        <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-6 lg:pb-28">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wide text-acc-clr font-sans-display">
            <span className="h-px w-9 bg-acc-clr" />
            A living archive for the connected world
          </div>

          <h1 className="mt-10 max-w-xl text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl lg:text-[68px] font-sans-display">
            Everything has an origin.
          </h1>
          <p className="mt-4 font-serif-display text-3xl italic text-acc-clr sm:text-5xl lg:text-[50px]">
            Every origin has a story.
          </p>

          <p className="mt-8 max-w-xl text-lg leading-8 text-tet-clr/85 font-sans-display">
            Discover, document and preserve the relationships, lineages and
            histories that connect our world.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 bg-acc-clr px-5 py-4 text-sm font-semibold text-pry-clr transition hover:brightness-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc-clr font-sans-display"
            >
              Start a Collection <ArrowRightIcon size={16} />
            </Link>
            <Link
              href="#features"
              className="inline-flex items-center border border-tet-clr/40 px-6 py-4 text-sm font-semibold text-tet-clr transition hover:bg-tet-clr/10 font-sans-display"
            >
              Explore ORIRAN
            </Link>
          </div>
        </div>

        <aside className="absolute right-10 top-[185px] hidden w-[290px] border-l border-acc-clr/60 pl-5 lg:block xl:right-[90px]">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-acc-clr font-sans-display">
            Connected histories
          </p>
          <blockquote className="mt-4 font-serif-display text-2xl leading-8 text-tet-clr">
            One remembered name can open a path through generations, places and time.
          </blockquote>
          <div className="mt-8 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-tet-clr/70 font-sans-display">
            <span className="h-px w-10 bg-acc-clr" />
            Archive field · 01
          </div>
        </aside>
      </section>
    </main>
  );
}