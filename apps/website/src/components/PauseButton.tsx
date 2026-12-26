import kit from './kit.module.css';

/** Pause or play, over a film that plays by itself. */
export function PauseButton({ playing, what, className = '', onClick }: { playing: boolean; what: 'film' | 'video'; className?: string; onClick: () => void }) {
  return (
    <button type="button" className={`${kit.pause} ${className}`} aria-label={`${playing ? 'Pause' : 'Play'} ${what}`} onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        <path d={playing ? 'M3 2h4v14H3zM11 2h4v14h-4z' : 'M4 1.5v15l12-7.5z'} />
      </svg>
    </button>
  );
}
