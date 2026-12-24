import { useEffect, useRef, useState } from 'react';

export function TerminalEntry({ personalName, onComplete, onPrepare, onHeadphonesComplete }: { personalName: string; onComplete: () => void; onPrepare?: () => void; onHeadphonesComplete?: () => void }) {
  const [name, setName] = useState('');
  const [phase, setPhase] = useState<'entry' | 'exit' | 'headphones' | 'text'>('entry');
  const [visible, setVisible] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const message = `Это не прогноз))) Привет, ${personalName}`;

  useEffect(() => {
    if (phase === 'text') onHeadphonesComplete?.();
  }, [phase, onHeadphonesComplete]);

  useEffect(() => {
    if (phase !== 'exit' && phase !== 'headphones') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setPhase(phase === 'exit' ? 'headphones' : 'text'), reduced ? 300 : phase === 'exit' ? 1000 : 3600);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'text') return;
    heading.current?.focus();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(message.length);
      return;
    }
    const timer = window.setInterval(() => setVisible((value) => {
      if (value >= message.length) { window.clearInterval(timer); return value; }
      return value + 1;
    }), 170);
    return () => window.clearInterval(timer);
  }, [phase, message]);

  useEffect(() => {
    if (phase !== 'text' || visible < message.length) return;
    const timer = window.setTimeout(onComplete, 3800);
    return () => window.clearTimeout(timer);
  }, [phase, visible, message.length, onComplete]);

  return (
    <section className={`terminal terminal-phase-${phase} ${phase !== 'entry' ? 'terminal-revealed' : ''}`} aria-label="Твой новогодний прогноз">
      <div className="crt-noise" aria-hidden="true" />
      {phase === 'text' && <div className="terminal-blizzard" aria-hidden="true">{Array.from({ length: 100 }, (_, index) => <i key={index} style={{ left: `${(index * 37) % 140 - 20}%`, top: `${(index * 29) % 120 - 10}%`, width: `${2 + index % 5}px`, height: `${2 + index % 5}px`, animationDelay: `${-index * .13}s`, animationDuration: `${.8 + index % 9 * .18}s` }} />)}</div>}
      {(phase === 'entry' || phase === 'exit') && <div className="terminal-body terminal-entry-content" inert={phase === 'exit'}>
        <p className="terminal-brand">AI FORECAST 2027</p>
        <div className="terminal-emblem" aria-hidden="true">✳</div>
        <h1 className="glitch-title" data-text="Кто ты?">Кто ты?</h1>
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) return;
          onPrepare?.();
          (document.activeElement as HTMLElement | null)?.blur();
          setName(name.trim());
          setPhase('exit');
        }}>
          <label className="sr-only" htmlFor="visitor-name">Твоё имя</label>
          <div className="terminal-input"><span aria-hidden="true">&gt;</span><input id="visitor-name" name="name" autoComplete="given-name" placeholder="Твоё имя" maxLength={40} required value={name} onChange={(event) => setName(event.target.value)} /></div>
          <button type="submit" disabled={!name.trim()}>УЗНАТЬ СВОЙ 2027 <span>↗</span></button>
        </form>
      </div>}
      {phase === 'headphones' && <div className="headphones-scene" role="status" aria-label="Надень наушники">
        <svg className="headphones-icon" viewBox="0 0 120 120" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M24 70V56a36 36 0 0 1 72 0v14" /><path d="M24 58v25M96 58v25" /><rect x="16" y="61" width="19" height="32" rx="8" /><rect x="85" y="61" width="19" height="32" rx="8" /></svg>
      </div>}
      {phase === 'text' && <div className="terminal-body identity-reveal">
        <h1 tabIndex={-1} ref={heading}><span className="sr-only">{message}</span><span aria-hidden="true">{message.slice(0, visible)}<span className="typing-cursor">▍</span></span></h1>
        {visible >= message.length && <div className="identity-after"><button onClick={onComplete}>Открыть подарок <span>↓</span></button></div>}
      </div>}
    </section>
  );
}
