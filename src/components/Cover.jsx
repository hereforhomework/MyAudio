const PALETTES = 8;
const RINGS = 6;

// Turns text into a repeatable stream of numbers from 0 to 1, so the same audio always gets the same cover.
function seededRandom(text) {
  let seed = 2166136261;
  for (const char of text) seed = Math.imul(seed ^ char.codePointAt(0), 16777619);
  return () => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5 | 0;
    return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296;
  };
}

// Generated artwork: rings of sound spreading from one point. Colours are in styles/cover.css.
export default function Cover({ seed, round = false, playing = false, className = '' }) {
  const random = seededRandom(seed);
  const palette = Math.floor(random() * PALETTES);
  const cx = 12 + random() * 76;
  const cy = 34 + random() * 58;
  const step = 13 + random() * 6;
  const classes = ['cover', `cover--${palette}`, round && 'cover--round', playing && 'cover--playing', className];

  return (
    <svg className={classes.filter(Boolean).join(' ')} viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="cover__background" width="100" height="100" />
      {Array.from({ length: RINGS }, (_, i) => (
        <circle key={i} className="cover__ring" cx={cx} cy={cy} r={step * (RINGS - i) + 6} />
      ))}
      <circle className="cover__core" cx={cx} cy={cy} r="8" />
    </svg>
  );
}
