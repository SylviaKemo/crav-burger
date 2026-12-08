/** Flat cartoon burger used on the preloader. */
export default function BurgerIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden {...props}>
      <g stroke="#3a0a0d" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        {/* bottom bun */}
        <rect x="32" y="150" width="136" height="30" rx="14" fill="#f39a3d" />
        {/* patty */}
        <rect x="26" y="126" width="148" height="28" rx="13" fill="#b93a4a" />
        {/* cheese */}
        <path d="M30 116 H170 L160 130 L145 122 L128 136 L110 122 L90 134 L72 122 L52 132 L40 122 Z" fill="#ffd23f" />
        {/* tomato */}
        <rect x="30" y="104" width="140" height="16" rx="8" fill="#e8453c" />
        {/* lettuce */}
        <path d="M24 100 Q36 88 48 100 Q60 88 72 100 Q84 88 96 100 Q108 88 120 100 Q132 88 144 100 Q156 88 176 100 L172 108 H28 Z" fill="#5bbf3a" />
        {/* top bun */}
        <path d="M30 96 C30 46 64 24 100 24 C136 24 170 46 170 96 Z" fill="#f39a3d" />
      </g>
      <g fill="#fff4dc">
        <ellipse cx="70" cy="55" rx="5" ry="3" transform="rotate(-20 70 55)" />
        <ellipse cx="100" cy="42" rx="5" ry="3" />
        <ellipse cx="130" cy="55" rx="5" ry="3" transform="rotate(20 130 55)" />
        <ellipse cx="85" cy="72" rx="5" ry="3" transform="rotate(-10 85 72)" />
        <ellipse cx="117" cy="72" rx="5" ry="3" transform="rotate(10 117 72)" />
      </g>
      <path d="M48 60 Q56 42 74 36" stroke="#ffd29a" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
