import { useId } from "react";
import { usePlayer } from "../../context/PlayerContext";
import "./Vinyl.css";

// The darker gaps are the lead-ins between cuts. Vary the pitch and depth
// slightly to avoid a regular interference pattern at small sizes.
const grooves = Array.from({ length: 149 }, (_, i) => {
  const radius = 204 + i * 1.9 + Math.sin(i * 1.6) * 0.25;
  if ([253, 320, 368, 432].some((gap) => Math.abs(radius - gap) < 3)) return null;
  return (
    <circle key={i} r={radius} strokeWidth={0.92 + Math.cos(i * 2.5) * 0.28}
      strokeOpacity={0.42 + Math.sin(i * 4.7) * 0.19} />
  );
});

export default function Vinyl() {
  const { isPlaying } = usePlayer();
  const grain = useId();

  return (
    <div className="landing-vinyl" aria-hidden="true">
      <svg viewBox="-500 -500 1000 1000" width="100%" height="100%">
        <defs>
          <filter id={grain}>
            <feTurbulence type="fractalNoise" baseFrequency=".76" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <g fill="none">
          <g stroke="#000">{grooves}</g>
          <g stroke="#fff" strokeOpacity=".15">
            {[182, 187, 196, 201, 250, 317, 365, 429, 487, 491, 495].map((r) => <circle key={r} r={r} />)}
          </g>
          <circle r="498" stroke="#000" strokeWidth="4" />
          <circle r="497" stroke="#fff" strokeOpacity=".28" />
        </g>
        <rect x="-500" y="-500" width="1000" height="1000" filter={`url(#${grain})`} opacity=".08" />
      </svg>

      {/* Only the printed layer moves. Reflections stay aligned with the light. */}
      <svg viewBox="-180 -180 360 360" className="landing-vinyl-label"
        style={{ animationPlayState: isPlaying ? "running" : "paused" }}>
        <rect x="-180" y="-180" width="360" height="360" filter={`url(#${grain})`} opacity=".45" />
        <g transform="rotate(-14)" textAnchor="middle" fill="#0b180f" fontWeight="800">
          <circle r="164" fill="none" stroke="#09190f" strokeOpacity=".5" />
          <circle r="60" fill="none" stroke="#071c10" strokeOpacity=".24" strokeWidth="2" />
          <circle r="62" fill="none" stroke="#fff" strokeOpacity=".25" />
          <path d="M-24 -110v9m12 -20v31m12 -41v51m12 -37v23m12 -18v13"
            fill="none" stroke="#0b180f" strokeWidth="8" strokeLinecap="round" />
          <text x="-108" y="4" fontSize="13" letterSpacing="1.5">SIDE A</text>
          <text x="108" y="4" fontSize="13" letterSpacing="1">33 ⅓</text>
          <text y="101" fontSize="33" letterSpacing="-2">AudioSaaS</text>
          <text y="125" fontSize="10" letterSpacing="4">STEREO</text>
        </g>
        <circle r="13" fill="#0a0a0a" stroke="#000" strokeWidth="3" />
      </svg>
    </div>
  );
}
