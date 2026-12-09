import { wallpaperUrl } from "./Wallpaper";

// Full-screen loading screen: a soft-serve style poop gets piped from a nozzle,
// tier by tier, then gets a face. Same light background and wallpaper as the app.
export default function Loader({ hidden = false, className = "" }: { hidden?: boolean; className?: string }) {
  return (
    <div
      className={`loader ${className} ${hidden ? "hidden" : ""}`}
      role="status"
      aria-label="Завантаження"
      aria-hidden={hidden}
    >
      <div className="wallpaper loader-wallpaper" style={{ backgroundImage: wallpaperUrl }} />
      <svg className="pile" viewBox="0 0 200 220" width="150" height="165" aria-hidden>
        {/* nozzle */}
        <path className="nozzle" d="M80 0h40v8l-6 10h-28l-6-10z" />

        {/* falling stream, sways a little like a soft-serve machine */}
        <g className="stream-sway">
          <rect className="stream" x="92" y="16" width="16" height="152" rx="8" />
        </g>

        <g className="pile-body">
          <ellipse className="pile-shadow" cx="100" cy="200" rx="66" ry="7" />
          <g className="tier tier-1">
            <ellipse cx="100" cy="170" rx="72" ry="27" />
            <path className="ridge" d="M40 162 Q100 150 160 162" />
          </g>
          <g className="tier tier-2">
            <ellipse cx="100" cy="139" rx="55" ry="24" />
            <path className="ridge" d="M54 132 Q100 121 146 132" />
          </g>
          <g className="tier tier-3">
            <ellipse cx="100" cy="111" rx="37" ry="19" />
          </g>
          <path className="tier tier-tip" d="M104 64c14 2 20 14 12 25c10 3 10 12 4 18H86c-6-9 2-18 12-19c-4-10 0-22 6-24z" />
          <g className="face">
            <circle className="eye" cx="84" cy="139" r="10" />
            <circle className="eye" cx="116" cy="139" r="10" />
            <circle className="pupil" cx="86" cy="141" r="4.5" />
            <circle className="pupil" cx="118" cy="141" r="4.5" />
            <path className="smile" d="M84 168 Q100 182 116 168" />
          </g>
        </g>
      </svg>
    </div>
  );
}
