export default function Brand() {
  return (
    <span className="brand">
      <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
        <circle className="brand__ring" cx="16" cy="16" r="15" />
        <circle className="brand__ring" cx="14" cy="18" r="10" />
        <circle className="brand__core" cx="12" cy="20" r="5" />
      </svg>
      <span className="brand__name">MyAudio</span>
    </span>
  );
}
