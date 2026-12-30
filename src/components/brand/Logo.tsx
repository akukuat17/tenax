export function Logo() {
  return (
    <span className="flex items-center gap-2">
      {/* Sama dengan favicon.svg, tapi mengikuti warna aksen. */}
      <svg viewBox="0 0 64 64" aria-hidden="true" className="size-9">
        <rect width="64" height="64" rx="18" className="fill-accent" />
        <path d="M15 33V22a4 4 0 0 1 4-4h26a4 4 0 0 1 4 4v11M32 19v29" fill="none" className="stroke-on-accent" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight">tenax</span>
    </span>
  )
}
