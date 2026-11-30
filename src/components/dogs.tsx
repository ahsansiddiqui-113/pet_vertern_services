import { cn } from "@/lib/utils";

type Palette = { body: string; ear: string; snout: string };

export const PALETTES: Record<string, Palette> = {
  golden: { body: "#e0a45c", ear: "#9a6428", snout: "#f6dfbb" },
  brown: { body: "#a8703c", ear: "#5e3a1a", snout: "#e9cfa8" },
  cream: { body: "#f1dcb4", ear: "#c79a5a", snout: "#fff3dc" },
  grey: { body: "#8d98a3", ear: "#4d5762", snout: "#d9dfe5" },
};

/** Side-view cartoon dog; legs and tail animate via CSS classes in globals.css. */
export function DogSide({ palette = "golden", className }: { palette?: keyof typeof PALETTES; className?: string }) {
  const c = PALETTES[palette];
  return (
    <svg viewBox="0 0 210 130" className={cn("dog-side overflow-visible", className)} aria-hidden="true">
      <ellipse className="dog-shadow" cx="105" cy="124" rx="70" ry="6" fill="#000" opacity=".15" />
      <g className="dog-bob">
        {/* tail */}
        <path className="dog-tail" d="M48 54 Q22 30 28 12" stroke={c.body} strokeWidth="11" strokeLinecap="round" fill="none" />
        {/* far legs */}
        <rect className="dog-leg dog-leg-b" x="66" y="76" width="13" height="40" rx="6.5" fill={c.ear} />
        <rect className="dog-leg dog-leg-c" x="124" y="76" width="13" height="40" rx="6.5" fill={c.ear} />
        {/* body */}
        <ellipse cx="98" cy="66" rx="55" ry="28" fill={c.body} />
        <ellipse cx="98" cy="80" rx="38" ry="14" fill={c.snout} opacity=".55" />
        {/* near legs */}
        <rect className="dog-leg dog-leg-a" x="54" y="76" width="14" height="42" rx="7" fill={c.body} />
        <rect className="dog-leg dog-leg-d" x="136" y="76" width="14" height="42" rx="7" fill={c.body} />
        {/* head */}
        <g className="dog-head">
          <ellipse cx="158" cy="46" rx="25" ry="23" fill={c.body} />
          <ellipse cx="180" cy="55" rx="17" ry="12" fill={c.snout} />
          <circle cx="194" cy="52" r="5" fill="#2b2b2b" />
          <circle cx="164" cy="40" r="5" fill="#2b2b2b" />
          <circle cx="165.5" cy="38.5" r="1.6" fill="#fff" />
          <path d="M178 66 q4 10 10 4" fill="#f27d8f" stroke="#f27d8f" strokeWidth="6" strokeLinecap="round" />
          <ellipse className="dog-ear" cx="146" cy="38" rx="10" ry="20" fill={c.ear} transform="rotate(18 146 38)" />
        </g>
      </g>
    </svg>
  );
}

/** Front-facing dog head that pops up from the bottom edge of its box. */
export function PeekDog({ palette = "golden", className, delay = 0 }: { palette?: keyof typeof PALETTES; className?: string; delay?: number }) {
  const c = PALETTES[palette];
  return (
    <div className={cn("pointer-events-none relative h-20 w-24 overflow-hidden", className)} aria-hidden="true">
      <svg viewBox="0 0 120 100" className="peek-dog absolute inset-x-0 bottom-0 w-full" style={{ animationDelay: `${delay}s` }}>
        <ellipse cx="22" cy="48" rx="15" ry="30" fill={c.ear} transform="rotate(14 22 48)" />
        <ellipse cx="98" cy="48" rx="15" ry="30" fill={c.ear} transform="rotate(-14 98 48)" />
        <ellipse cx="60" cy="56" rx="38" ry="40" fill={c.body} />
        <ellipse cx="60" cy="72" rx="22" ry="17" fill={c.snout} />
        <ellipse cx="60" cy="64" rx="8" ry="6" fill="#2b2b2b" />
        <circle cx="44" cy="46" r="5.5" fill="#2b2b2b" /><circle cx="45.5" cy="44.5" r="1.8" fill="#fff" />
        <circle cx="76" cy="46" r="5.5" fill="#2b2b2b" /><circle cx="77.5" cy="44.5" r="1.8" fill="#fff" />
        <rect x="55" y="76" width="10" height="14" rx="5" fill="#f27d8f" />
        <ellipse className="peek-paw" cx="28" cy="98" rx="11" ry="8" fill={c.snout} />
        <ellipse className="peek-paw peek-paw-r" cx="92" cy="98" rx="11" ry="8" fill={c.snout} />
      </svg>
    </div>
  );
}

/** Ground strip with dogs running across at different depths. */
export function RunningDogs() {
  return (
    <div className="run-stage relative mx-auto mt-10 h-36 w-full overflow-hidden" aria-hidden="true">
      <div className="absolute inset-x-0 bottom-3 border-t-2 border-dashed border-primary/20" />
      {/* far, slow, small */}
      <div className="run-dog run-far">
        <DogSide palette="grey" className="w-24" />
      </div>
      {/* mid, opposite direction */}
      <div className="run-dog run-back">
        <DogSide palette="cream" className="w-32" />
      </div>
      {/* near, fast, big */}
      <div className="run-dog run-near">
        <DogSide palette="golden" className="w-44" />
      </div>
      <div className="run-dog run-near2">
        <DogSide palette="brown" className="w-36" />
      </div>
    </div>
  );
}
