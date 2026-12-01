import { useId } from "react";

export function Logo({ taille = 36 }: { taille?: number }) {
  const id = useId();
  return (
    <svg width={taille} height={taille} viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
      <defs>
        <radialGradient id={`${id}-sphere`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#FFE38A" />
          <stop offset="0.45" stopColor="#F5B700" />
          <stop offset="1" stopColor="#8F6200" />
        </radialGradient>
        <radialGradient id={`${id}-pastille`} cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#DDE3EE" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="19" fill={`url(#${id}-sphere)`} />
      <ellipse cx="18.5" cy="18.8" rx="10.5" ry="10" fill={`url(#${id}-pastille)`} />
      <text
        x="18.5"
        y="22.9"
        textAnchor="middle"
        fontFamily="Bricolage Grotesque Variable, sans-serif"
        fontWeight="800"
        fontSize="11.5"
        fill="#0F1B3D"
      >
        90
      </text>
      <ellipse cx="12" cy="9" rx="5" ry="2.4" fill="#FFFFFF" opacity="0.6" transform="rotate(-30 12 9)" />
    </svg>
  );
}
