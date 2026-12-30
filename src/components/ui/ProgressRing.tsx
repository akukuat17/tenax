/** Cincin persentase untuk kartu target mingguan. */
export function ProgressRing({ ratio, label, size = 92 }: { ratio: number; label: string; size?: number }) {
  const percent = Math.round(Math.max(0, ratio) * 100)
  return (
    <div role="img" aria-label={`${label}: ${percent}%`} className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" fill="none" strokeWidth="9" strokeLinecap="round">
        <circle cx="50" cy="50" r="44" stroke="currentColor" className="opacity-15" />
        {percent > 0 && (
          <circle cx="50" cy="50" r="44" pathLength="100" stroke="var(--color-accent)" strokeDasharray={`${Math.min(100, percent)} 100`} />
        )}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <strong className="text-lg">{percent}%</strong>
        <span className="text-[0.6875rem] opacity-70">{label}</span>
      </span>
    </div>
  )
}
