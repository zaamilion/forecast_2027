import { useEffect, useState } from 'react';

export function Analysis({ lines, onComplete }: { lines: string[]; onComplete: () => void }) {
  const [visible, setVisible] = useState(1);

  useEffect(() => {
    if (visible >= lines.length) return;
    const timer = window.setTimeout(() => setVisible((value) => value + 1), 1400);
    return () => window.clearTimeout(timer);
  }, [visible, lines.length]);

  return (
    <section className="analysis enter" aria-labelledby="analysis-title">
      <p className="eyebrow">Считываем между строк</p>
      <h1 id="analysis-title">Будущее становится<br /><em>чуть ближе.</em></h1>
      <div className="analysis-lines" role="status" aria-live="polite" aria-atomic="true">
        {lines.slice(0, visible).map((line, index) => <p key={line}><span>0{index + 1}</span>{line}</p>)}
      </div>
      <button className="primary" onClick={onComplete}>{visible >= lines.length ? 'Что за совпадения?' : 'Перейти к результату'} <span>↗</span></button>
    </section>
  );
}
