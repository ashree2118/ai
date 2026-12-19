"use client";

export function Controls({
  playing, onToggle, onNext, onReset, label,
}: { playing: boolean; onToggle: () => void; onNext: () => void; onReset: () => void; label: string }) {
  const btn =
    "rounded-full border border-foreground/15 bg-white/85 px-3.5 py-1.5 text-xs font-medium transition-colors hover:bg-(--accent) hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent)";
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Playback controls">
      <button type="button" className={btn} onClick={onToggle} aria-pressed={playing}>
        {playing ? "Pause" : "Play"}
      </button>
      <button type="button" className={btn} onClick={onNext}>Step</button>
      <button type="button" className={btn} onClick={onReset}>Reset</button>
      <span className="ml-1 text-xs text-foreground/70" aria-live="polite">{label}</span>
    </div>
  );
}

export function Segmented<T extends string>({
  options, value, onChange, label,
}: { options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--accent) ${
            value === o.id ? "bg-(--accent) text-white" : "border border-foreground/15 bg-white/85 hover:bg-white"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
