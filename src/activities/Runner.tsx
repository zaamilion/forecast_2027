import { useEffect, useRef, useState } from 'react';

export function Runner({ active }: { active: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [ended, setEnded] = useState(false);
  const [view, setView] = useState({ obstacle: 105, height: 0 });
  const world = useRef({ obstacle: 105, height: 0, velocity: 0, score: 0 });

  useEffect(() => {
    if (!playing || !active) return;
    let frame = 0;
    let previous = 0;
    function tick(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, .04) : 0;
      previous = now;
      const state = world.current;
      state.obstacle -= dt * (38 + Math.min(state.score * 2, 24));
      state.velocity -= 1050 * dt;
      state.height = Math.max(0, state.height + state.velocity * dt);
      if (state.height === 0) state.velocity = 0;
      if (state.obstacle > 12 && state.obstacle < 28 && state.height < 42) {
        setPlaying(false); setEnded(true); return;
      }
      if (state.obstacle < -10) { state.obstacle = 105; state.score++; setScore(state.score); }
      setView({ obstacle: state.obstacle, height: state.height });
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active]);

  function jump() { if (playing && world.current.height === 0) world.current.velocity = 480; }
  function start() {
    world.current = { obstacle: 105, height: 0, velocity: 0, score: 0 };
    setView({ obstacle: 105, height: 0 }); setScore(0); setEnded(false); setPlaying(true);
  }

  return <div className="runner">
    <div className="runner-world" aria-hidden="true"><div className="runner-board">ФИЗМАТ / {score}</div><span className="runner-chaser">◉</span><span className="runner-person" style={{ bottom: 22 + view.height }}>🏃</span><span className="runner-obstacle" style={{ left: `${view.obstacle}%` }}>{score % 2 ? '2' : '▥'}</span><div className="runner-floor" /></div>
    <p role="status">{ended ? `Сансаныч догнал! Пройдено препятствий: ${score}.` : playing ? `Пройдено: ${score}. ${active ? 'Прыгай через парты и двойки.' : 'Пауза.'}` : 'Сансаныч уже катится. Готов бежать?'}</p>
    <button className="story-button" onClick={playing ? jump : start}>{playing ? 'Прыгнуть ↑' : ended ? 'Ещё попытка ↗' : 'Побежали →'}</button>
    <p className="media-note">Игра необязательна. Листай дальше в любой момент.</p>
  </div>;
}
