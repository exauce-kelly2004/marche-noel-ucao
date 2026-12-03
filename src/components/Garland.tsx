/**
 * Guirlande d'ampoules tendue sur toute la largeur.
 * Le fil s'étire avec l'écran ; chaque ampoule est placée à part et garde ses proportions.
 * Les ampoules s'allument une à une au chargement, puis leur halo scintille (CSS, sans JavaScript).
 * Couleurs de la charte uniquement : blanc et rouge (aucun or).
 */
type Props = {
  /** Nombre d'ampoules. */
  bulbs?: number;
  /** « night » sur fond encre, « day » sur fond clair. */
  tone?: "night" | "day";
  className?: string;
};

const TOP = 12; // ancrage du fil (en % de la hauteur)
const LOW = 78; // point le plus bas du fil (en %)

/** Position (en %) d'un point du fil, courbe de Bézier quadratique symétrique. */
function at(t: number) {
  const ctrl = 2 * LOW - TOP; // point de contrôle pour que le milieu passe par LOW
  const y = (1 - t) ** 2 * TOP + 2 * (1 - t) * t * ctrl + t ** 2 * TOP;
  return { x: t * 100, y };
}

export default function Garland({ bulbs = 22, tone = "night", className = "" }: Props) {
  const cable = tone === "night" ? "rgba(255,255,255,.3)" : "rgba(28,20,22,.32)";
  const socket = tone === "night" ? "#5C5254" : "#1C1416";
  const list = Array.from({ length: bulbs }, (_, i) => {
    const t = (i + 0.5) / bulbs;
    const p = at(t);
    // Inclinaison selon la pente du fil (en degrés, atténuée car l'axe vertical est comprimé).
    const slope = (at(Math.min(1, t + 0.01)).y - at(Math.max(0, t - 0.01)).y) / 2;
    return { ...p, tilt: Math.max(-25, Math.min(25, slope * 6)), red: i % 3 === 1, i };
  });
  return (
    <div aria-hidden className={`garland pointer-events-none relative h-[64px] w-full sm:h-[84px] ${className}`}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={`M0 ${TOP} Q50 ${2 * LOW - TOP} 100 ${TOP}`} fill="none" stroke={cable} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      {list.map((b) => (
        <span key={b.i} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%`, transform: `translateX(-50%) rotate(${b.tilt}deg)`, transformOrigin: "50% 0" }}>
          <span
            className="bulb-glow absolute left-1/2 top-[6px] h-10 w-10 -translate-x-1/2 rounded-full"
            style={{
              background: `radial-gradient(circle, ${b.red ? "rgba(200,16,46,.85)" : "rgba(255,255,255,.9)"} 0%, rgba(255,255,255,0) 68%)`,
              animationDelay: `${0.35 + b.i * 0.07}s, ${2 + ((b.i * 7) % 11) * 0.37}s`,
            }}
          />
          <span className="relative mx-auto block h-[6px] w-[5px] rounded-[1.5px]" style={{ background: socket }} />
          <span
            className="bulb relative mx-auto block h-[17px] w-[11px] rounded-[50%_50%_48%_48%/40%_40%_60%_60%]"
            style={{ background: b.red ? "#C8102E" : "#FFFFFF", boxShadow: tone === "day" && !b.red ? "inset 0 0 0 1px rgba(28,20,22,.15)" : "none", animationDelay: `${0.35 + b.i * 0.07}s` }}
          />
        </span>
      ))}
    </div>
  );
}
