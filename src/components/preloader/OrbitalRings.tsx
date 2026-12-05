/**
 * Three concentric orbits in one SVG.
 *
 * Hooks for the preloader timeline (no client code here):
 *   [data-pl-ring]      outer group per ring: entrance scale/fade, exit expansion
 *   [data-pl-spin="n"]  rotates continuously, one turn per |n| seconds (sign = direction)
 *   [data-pl-progress]  inner arc whose stroke-dashoffset tracks the counter
 *   [data-pl-glow]      opacity rises with progress
 */
const C = 300; // centre of the 600×600 viewBox
const circ = (r: number) => 2 * Math.PI * r;

function Arc({
  r,
  fraction,
  offset = 0,
  className,
  width = 1,
}: {
  r: number;
  fraction: number;
  offset?: number;
  className: string;
  width?: number;
}) {
  const len = circ(r);
  return (
    <circle
      cx={C}
      cy={C}
      r={r}
      fill="none"
      strokeWidth={width}
      strokeLinecap="round"
      strokeDasharray={`${len * fraction} ${len}`}
      strokeDashoffset={-len * offset}
      className={className}
    />
  );
}

function Dot({ r, angle, size = 2.4, className }: { r: number; angle: number; size?: number; className: string }) {
  const a = (angle * Math.PI) / 180;
  return <circle cx={C + Math.cos(a) * r} cy={C + Math.sin(a) * r} r={size} className={className} />;
}

export default function OrbitalRings({ className = "" }: { className?: string }) {
  const inner = 118;
  const middle = 172;
  const outer = 236;

  return (
    <svg viewBox="0 0 600 600" aria-hidden className={`overflow-visible ${className}`}>
      {/* Inner orbit: the progress ring */}
      <g data-pl-ring="">
        <circle cx={C} cy={C} r={inner} fill="none" strokeWidth={1} className="stroke-glow/15" />
        <circle
          data-pl-progress=""
          cx={C}
          cy={C}
          r={inner}
          fill="none"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeDasharray={circ(inner)}
          strokeDashoffset={circ(inner)}
          transform={`rotate(-90 ${C} ${C})`}
          className="stroke-volt"
        />
        <g data-pl-spin="7">
          <Dot r={inner} angle={0} size={2.2} className="fill-glow" />
        </g>
      </g>

      {/* Middle orbit: fine tick ring + a fast arc carrying a light */}
      <g data-pl-ring="">
        <g data-pl-spin="48">
          <circle
            cx={C}
            cy={C}
            r={middle}
            fill="none"
            strokeWidth={1}
            strokeDasharray="1 7"
            className="stroke-glow/40"
          />
        </g>
        <g data-pl-spin="-11">
          <Arc r={middle} fraction={0.22} className="stroke-volt" width={1.2} />
          <Dot r={middle} angle={0} size={2.6} className="fill-ink" />
          <Arc r={middle} fraction={0.05} offset={0.5} className="stroke-glow/60" />
        </g>
      </g>

      {/* Outer orbit: faint track, slow counter-rotating fragments */}
      <g data-pl-ring="">
        <circle cx={C} cy={C} r={outer} fill="none" strokeWidth={1} className="stroke-glow/[0.08]" />
        <g data-pl-spin="19">
          <Arc r={outer} fraction={0.12} className="stroke-glow/50" />
          <Arc r={outer} fraction={0.035} offset={0.42} className="stroke-volt" width={1.4} />
          <Dot r={outer} angle={152} size={1.8} className="fill-glow" />
          <Dot r={outer} angle={290} size={1.4} className="fill-volt" />
        </g>
      </g>
    </svg>
  );
}
