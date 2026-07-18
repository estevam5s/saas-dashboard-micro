"use client"
export function GradientBars({ count = 15 }: { count?: number }) {
  const height = (i: number, t: number) => { const p = i / (t - 1); const d = Math.abs(p - 0.5); return 30 + 70 * Math.pow(d * 2, 1.2) }
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      <style>{`@keyframes pulseBar{0%{opacity:.55}100%{opacity:1}}`}</style>
      <div className="flex h-full w-full" style={{ transform: "translateZ(0)" }}>
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} style={{ flex: `1 0 calc(100% / ${count})`, maxWidth: `calc(100% / ${count})`, height: "100%", background: "linear-gradient(to top, rgba(99,102,241,0.85), transparent)", transform: `scaleY(${height(i, count) / 100})`, transformOrigin: "bottom", transition: "transform .5s ease-in-out", animation: "pulseBar 2s ease-in-out infinite alternate", animationDelay: `${i * 0.1}s` }} />
        ))}
      </div>
    </div>
  )
}
