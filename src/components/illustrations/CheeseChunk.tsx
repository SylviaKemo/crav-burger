import { useId } from "react";

/**
 * A wedge of holey yellow cheese, drawn in three shaded faces (top, cut front,
 * rind side) so it reads as a solid chunk next to the ingredient photos.
 */
export default function CheeseChunk({ className }: { className?: string }) {
  const id = useId();
  const top = `${id}-top`;
  const front = `${id}-front`;
  const side = `${id}-side`;
  const hole = `${id}-hole`;

  return (
    <svg viewBox="0 0 500 300" className={className} aria-hidden>
      <defs>
        <linearGradient id={top} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#ffe27a" />
          <stop offset="1" stopColor="#ffd043" />
        </linearGradient>
        <linearGradient id={front} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffc928" />
          <stop offset="1" stopColor="#f0a410" />
        </linearGradient>
        <linearGradient id={side} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1a514" />
          <stop offset="1" stopColor="#d9860a" />
        </linearGradient>
        <radialGradient id={hole} cx="0.5" cy="0.35" r="0.65">
          <stop offset="0" stopColor="#c87a06" />
          <stop offset="0.75" stopColor="#e3990f" />
          <stop offset="1" stopColor="#f7b82a" />
        </radialGradient>
      </defs>

      {/* rind side */}
      <path d="M440 150 L490 52 L490 186 Q489 196 480 203 L440 286 Z" fill={`url(#${side})`} />
      {/* cut front face */}
      <path d="M30 162 L440 150 L440 286 Q300 292 40 296 Q30 296 30 286 Z" fill={`url(#${front})`} />
      {/* top face */}
      <path d="M30 162 L490 52 L440 150 Z" fill={`url(#${top})`} />
      {/* soft edge highlights */}
      <path d="M32 161 L440 150 L489 54" fill="none" stroke="#fff3b8" strokeWidth="4" strokeLinejoin="round" opacity="0.8" />

      {/* holes in the front face */}
      <g fill={`url(#${hole})`}>
        <ellipse cx="120" cy="215" rx="26" ry="23" />
        <ellipse cx="225" cy="250" rx="17" ry="15" />
        <ellipse cx="300" cy="198" rx="33" ry="29" />
        <ellipse cx="395" cy="250" rx="20" ry="18" />
        <ellipse cx="185" cy="182" rx="10" ry="9" />
        <ellipse cx="375" cy="180" rx="12" ry="11" />
        <ellipse cx="70" cy="265" rx="11" ry="10" />
        {/* holes on the rind side, squeezed by the angle */}
        <ellipse cx="466" cy="150" rx="9" ry="16" />
        <ellipse cx="470" cy="215" rx="7" ry="12" />
        {/* holes on the top face, flattened by perspective */}
        <ellipse cx="300" cy="118" rx="24" ry="8" transform="rotate(-13 300 118)" />
        <ellipse cx="190" cy="141" rx="14" ry="5" transform="rotate(-13 190 141)" />
        <ellipse cx="410" cy="100" rx="12" ry="4.5" transform="rotate(-13 410 100)" />
      </g>
      {/* lit lower rims inside the front holes */}
      <g fill="none" stroke="#ffd65c" strokeWidth="3" strokeLinecap="round" opacity="0.9">
        <path d="M97 224 A26 23 0 0 0 143 224" />
        <path d="M268 208 A33 29 0 0 0 332 208" />
        <path d="M209 255 A17 15 0 0 0 241 255" />
        <path d="M376 256 A20 18 0 0 0 414 256" />
      </g>
    </svg>
  );
}
