export function HolidayAtmosphere() {
  return <div className="holiday-atmosphere" aria-hidden="true">
    <div className="holiday-lights">{Array.from({ length: 11 }, (_, i) => <i key={i} style={{ animationDelay: `${i * .27}s` }} />)}</div>
    <div className="snowfall">{Array.from({ length: 32 }, (_, i) => <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-(i * 1.7)}s`, animationDuration: `${9 + i % 9}s`, width: `${2 + i % 4}px`, height: `${2 + i % 4}px` }} />)}</div>
  </div>;
}
