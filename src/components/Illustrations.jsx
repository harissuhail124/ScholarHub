// Hand-drawn SVG illustrations for the landing page.
// Colours mirror src/styles/tokens.css (SVG attributes can't read CSS variables).
const C = {
  ink: "#1d2a6b",
  gold: "#f5b301",
  paper: "#f4f5fb",
  white: "#ffffff",
  soft: "#e8ebfa",
  muted: "#566086",
  line: "#dde1f0",
  open: "#1f8f63",
  bad: "#c8412f",
  mint: "#d9f2e6",
};
const font = "DM Sans, system-ui, sans-serif";

// Scattered notices flowing into one place (the hero)
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 520 420" aria-hidden="true" focusable="false">
      <g fill="none" stroke={C.gold} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 10">
        <path className="flow" d="M180 76 C 216 76 204 210 238 210" />
        <path className="flow" d="M184 196 C 210 196 214 210 238 210" />
        <path className="flow" d="M186 322 C 220 322 204 210 238 210" />
      </g>
      <circle cx="238" cy="210" r="7" fill={C.gold} />

      {/* notice board paper */}
      <g transform="translate(8 30) rotate(-5)" fontFamily={font}>
        <rect width="170" height="92" rx="6" fill={C.paper} />
        <circle cx="85" cy="10" r="5" fill={C.bad} />
        <text x="14" y="40" fontSize="14" fontWeight="700" fill={C.ink}>Notice board</text>
        <text x="14" y="60" fontSize="12.5" fill={C.muted}>Forms accepted till</text>
        <text x="14" y="77" fontSize="12.5" fill={C.muted}>the 15th, see office</text>
      </g>

      {/* forwarded chat message */}
      <g transform="translate(4 160) rotate(3)" fontFamily={font}>
        <rect width="178" height="72" rx="14" fill={C.mint} />
        <path d="M146 70 L160 88 L166 70 Z" fill={C.mint} />
        <text x="14" y="30" fontSize="13" fontWeight="700" fill={C.ink}>Fwd: scholarship dekha?</text>
        <text x="14" y="50" fontSize="12.5" fill={C.muted}>date shayad kal thi</text>
      </g>

      {/* social media post */}
      <g transform="translate(10 270) rotate(-3)" fontFamily={font}>
        <rect width="172" height="104" rx="8" fill={C.white} />
        <circle cx="22" cy="20" r="8" fill={C.soft} />
        <rect x="38" y="13" width="70" height="6" rx="3" fill={C.line} />
        <rect x="38" y="24" width="44" height="5" rx="2.5" fill={C.line} />
        <text x="14" y="58" fontSize="13" fontWeight="700" fill={C.ink}>Apply now! CGPA 3.5+</text>
        <text x="14" y="76" fontSize="12" fill={C.muted}>Details in the comments</text>
        <text x="14" y="94" fontSize="11" fill={C.muted}>seen 2 days ago</text>
      </g>
    </svg>
  );
}

// ---- Story storyboard (viewBox 240 x 150) ----

// 1. Information is everywhere
export function StoryScatter() {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label="A notice, a chat message and a social post, each with different information">
      <g fontFamily={font}>
        <g transform="translate(14 24) rotate(-6)">
          <rect width="84" height="58" rx="5" fill={C.white} stroke={C.line} />
          <circle cx="42" cy="8" r="4" fill={C.bad} />
          <rect x="10" y="22" width="52" height="5" rx="2.5" fill={C.line} />
          <rect x="10" y="34" width="38" height="5" rx="2.5" fill={C.line} />
        </g>
        <g transform="translate(120 14) rotate(4)">
          <rect width="96" height="44" rx="12" fill={C.mint} />
          <rect x="12" y="14" width="60" height="5" rx="2.5" fill="#a9d9c1" />
          <rect x="12" y="26" width="40" height="5" rx="2.5" fill="#a9d9c1" />
        </g>
        <g transform="translate(76 86) rotate(-2)">
          <rect width="100" height="52" rx="6" fill={C.white} stroke={C.line} />
          <circle cx="16" cy="16" r="6" fill={C.soft} />
          <rect x="28" y="12" width="48" height="5" rx="2.5" fill={C.line} />
          <rect x="12" y="32" width="70" height="5" rx="2.5" fill={C.line} />
        </g>
        <circle cx="30" cy="112" r="13" fill={C.gold} />
        <text x="30" y="119" textAnchor="middle" fontSize="19" fontWeight="800" fill={C.ink}>?</text>
        <circle cx="206" cy="100" r="13" fill={C.gold} />
        <text x="206" y="107" textAnchor="middle" fontSize="19" fontWeight="800" fill={C.ink}>?</text>
      </g>
    </svg>
  );
}

// 2. The deadline already passed
export function StoryMissed() {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label="A calendar with the deadline date already stamped closed">
      <g fontFamily={font}>
        <rect x="52" y="14" width="136" height="120" rx="10" fill={C.white} stroke={C.line} />
        <path d="M52 24a10 10 0 0 1 10-10h116a10 10 0 0 1 10 10v16H52z" fill={C.ink} />
        <rect x="80" y="6" width="6" height="16" rx="3" fill={C.gold} />
        <rect x="154" y="6" width="6" height="16" rx="3" fill={C.gold} />
        {[0, 1, 2, 3].map((r) =>
          [0, 1, 2, 3, 4].map((c) => (
            <rect
              key={`${r}-${c}`}
              x={66 + c * 24}
              y={52 + r * 20}
              width="14"
              height="10"
              rx="3"
              fill={r === 1 && c === 2 ? C.bad : C.soft}
            />
          ))
        )}
        <g transform="translate(120 78) rotate(-12)">
          <rect x="-40" y="-14" width="80" height="28" rx="5" fill={C.white} stroke={C.bad} strokeWidth="3" />
          <text x="0" y="6" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.bad}>Closed</text>
        </g>
      </g>
    </svg>
  );
}

// 3. Hours spent, but not eligible
export function StoryMismatch() {
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label="A requirements sheet where the CGPA requirement is not met">
      <g fontFamily={font}>
        <rect x="40" y="12" width="132" height="126" rx="8" fill={C.white} stroke={C.line} />
        {[
          ["Degree level", true],
          ["Field of study", true],
          ["City", true],
          ["CGPA 3.5+", false],
        ].map(([label, ok], i) => (
          <g key={label} transform={`translate(54 ${34 + i * 28})`}>
            <circle cx="9" cy="0" r="9" fill={ok ? C.open : C.bad} />
            <path
              d={ok ? "M4.5 0 l3.2 3.2 l6 -6" : "M5 -4 l8 8 M13 -4 l-8 8"}
              stroke="#fff"
              strokeWidth="2.2"
              strokeLinecap="round"
              fill="none"
            />
            <text x="26" y="4.5" fontSize="12.5" fontWeight={ok ? 500 : 700} fill={ok ? C.muted : C.ink}>
              {label}
            </text>
          </g>
        ))}
        <circle cx="190" cy="100" r="30" fill={C.soft} stroke={C.ink} strokeWidth="4" />
        <path d="M190 80v20l14 8" stroke={C.ink} strokeWidth="4" strokeLinecap="round" fill="none" />
        <circle cx="190" cy="100" r="3.5" fill={C.gold} />
      </g>
    </svg>
  );
}

// ---- Step icons (64 x 64) ----

export function StepFind() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="6" y="10" width="34" height="8" rx="4" fill={C.soft} />
      <rect x="6" y="24" width="26" height="8" rx="4" fill={C.soft} />
      <circle cx="30" cy="34" r="16" fill={C.white} stroke={C.ink} strokeWidth="4" />
      <path d="M42 46 L56 58" stroke={C.gold} strokeWidth="7" strokeLinecap="round" />
      <path d="M23 34h14" stroke={C.ink} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function StepCheck() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="6" y="12" width="46" height="38" rx="8" fill={C.soft} stroke={C.ink} strokeWidth="3" />
      <circle cx="21" cy="27" r="6" fill={C.gold} />
      <path d="M33 24h12M33 34h12M14 41h20" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
      <circle cx="48" cy="46" r="12" fill={C.open} />
      <path d="M42.5 46 l4 4 l7.5 -8" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

export function StepTrack() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="6" y="10" width="52" height="46" rx="8" fill={C.white} stroke={C.ink} strokeWidth="3" />
      <path d="M6 18a8 8 0 0 1 8-8h36a8 8 0 0 1 8 8v8H6z" fill={C.ink} />
      <circle cx="20" cy="38" r="4" fill={C.open} />
      <circle cx="32" cy="38" r="4" fill={C.gold} />
      <circle cx="44" cy="38" r="4" fill={C.line} />
      <rect x="14" y="46" width="36" height="5" rx="2.5" fill={C.line} />
      <rect x="14" y="46" width="22" height="5" rx="2.5" fill={C.gold} />
    </svg>
  );
}
