import { useEffect, useRef, useState } from 'react';
import musicUrl from '../shared/misha/vodn.mp3';
import faceUrl from '../shared/misha/face.png';
import '../styles/catch-eggs.css';

const positions = ['Слева сверху', 'Справа сверху', 'Слева снизу', 'Справа снизу'];
type Egg = { id: number; lane: number; progress: number };

export function CatchEggs({ active }: { active: boolean }) {
  const music = useRef<HTMLAudioElement>(null);
  const sound = useRef<AudioContext | null>(null);
  const basket = useRef(0);
  const world = useRef({ eggs: [] as Egg[], score: 0, misses: 0, spawn: 0, id: 0 });
  const [lane, setLane] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [view, setView] = useState({ eggs: [] as Egg[], score: 0, misses: 0 });
  const [muted, setMuted] = useState(false);

  function prepareSounds() {
    try {
      sound.current ??= new AudioContext();
      if (sound.current.state === 'suspended') void sound.current.resume().catch(() => {});
    } catch { /* The game remains playable without audio support. */ }
  }

  function playTone(frequency: number, endFrequency: number, delay: number, duration: number, volume: number, type: OscillatorType) {
    const context = sound.current;
    if (!context || context.state !== 'running') return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
    gain.gain.setValueAtTime(.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function playEggSound(caught: boolean) {
    if (caught) playTone(780, 1200, 0, .12, .07, 'square');
    else {
      playTone(950, 240, 0, .09, .16, 'sawtooth');
      playTone(650, 170, .045, .12, .12, 'square');
      playTone(420, 120, .11, .16, .1, 'sawtooth');
    }
  }

  function playGameOverSound() {
    [520, 440, 350, 260].forEach((frequency, index) => {
      playTone(frequency, frequency * .85, .3 + index * .18, index === 3 ? .5 : .16, .14, 'square');
    });
  }

  useEffect(() => () => {
    if (sound.current) void sound.current.close().catch(() => {});
    sound.current = null;
  }, []);

  function playMusic() {
    if (active && music.current) void music.current.play().catch(() => {});
  }

  useEffect(() => {
    const player = music.current;
    if (!player) return;
    player.volume = .2;
    if (active) void player.play().catch(() => {});
    else player.pause();
    return () => player.pause();
  }, [active]);

  useEffect(() => {
    if (!active || !playing) return;
    let frame = 0;
    let previous = 0;
    function tick(now: number) {
      const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
      previous = now;
      const state = world.current;
      state.spawn -= dt;
      if (state.spawn <= 0) {
        state.eggs.push({ id: state.id++, lane: Math.floor(Math.random() * 4), progress: 0 });
        state.spawn = Math.max(.5, 1.1 - state.score * .025);
      }
      for (const egg of state.eggs) {
        egg.progress += dt / Math.max(.85, 1.8 - state.score * .025);
        if (egg.progress >= 1) {
          const caught = egg.lane === basket.current;
          if (caught) state.score++;
          else state.misses++;
          playEggSound(caught);
        }
      }
      state.eggs = state.eggs.filter((egg) => egg.progress < 1);
      setView({ eggs: state.eggs.map((egg) => ({ ...egg })), score: state.score, misses: state.misses });
      if (state.misses >= 3) { playGameOverSound(); setPlaying(false); setEnded(true); return; }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, playing]);

  function choose(index: number) {
    prepareSounds();
    basket.current = index;
    setLane(index);
    playMusic();
  }

  function start() {
    prepareSounds();
    world.current = { eggs: [], score: 0, misses: 0, spawn: .5, id: 0 };
    setView({ eggs: [], score: 0, misses: 0 });
    setEnded(false); setPlaying(true); playMusic();
  }

  return <div className="catch-eggs" onKeyDown={(event) => {
    const keys: Record<string, number> = { q: 0, e: 1, a: 2, d: 3, й: 0, у: 1, ф: 2, в: 3 };
    const key = event.key.toLowerCase();
    if (key in keys) { event.preventDefault(); choose(keys[key]); }
    else if (event.key.startsWith('Arrow')) {
      event.preventDefault();
      if (event.key === 'ArrowLeft') choose(basket.current & 2);
      if (event.key === 'ArrowRight') choose((basket.current & 2) + 1);
      if (event.key === 'ArrowUp') choose(basket.current % 2);
      if (event.key === 'ArrowDown') choose(basket.current % 2 + 2);
    }
  }}>
    <audio ref={music} src={musicUrl} loop muted={muted} preload="auto" />
    <div className="catch-console">
      <div className="catch-brand">ЭЛЕКТРОНИКА <span>МИША · ИМ-2027</span></div>
      <div className="catch-score" role="status">Яйца: {String(view.score).padStart(3, '0')} <span>Промахи: {Math.min(view.misses, 3)} / 3</span></div>
      <div className="catch-screen" aria-label="Игровое поле: Миша ловит яйца">
        <svg className="catch-drawing" viewBox="0 0 320 240" aria-hidden="true">
          <defs><pattern id="catch-grain" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h1v1H0z" fill="#34452b" opacity=".1" /></pattern><clipPath id="catch-face"><ellipse cx="160" cy="83" rx="25" ry="30" /></clipPath></defs>
          <path fill="url(#catch-grain)" d="M0 0h320v240H0z" />
          <g fill="none" stroke="#526044" strokeWidth="2" strokeLinejoin="round">
            <path d="M4 23h39v23H4zM277 23h39v23h-39zM4 119h39v23H4zM277 119h39v23h-39zM10 19V8h25v11M285 19V8h25v11M10 115v-11h25v11M285 115v-11h25v11" />
            <path d="M10 57l112 40v7L10 64zM310 57L198 97v7l112-40zM10 153l112 40v7L10 160zM310 153l-112 40v7l112-40z" fill="#758265" />
            <path d="M17 221h286M30 221v-13m30 13v-17m30 17v-12m140 12v-12m30 12v-17m30 17v-13" opacity=".5" />
          </g>
          {[0, 1, 2, 3].map((index) => <g key={index} transform={`translate(${index % 2 ? 320 : 0} ${index < 2 ? 0 : 96}) scale(${index % 2 ? -1 : 1} 1)`} fill="#47573a" stroke="#34452b" strokeWidth="1.5"><path d="M12 43c-8-12-5-22 4-21 2-10 15-12 21-4l-3 6c9 13-1 25-22 19z" /><path d="M15 30c2-7 11-7 14 0-5 5-10 5-14 0z" fill="#aeba8e" /><path d="M27 12l2-5 4 4 4-2 2 6M39 22l7 3-7 3M19 44l-3 7m13-7 3 7" /><circle cx="35" cy="19" r="1.5" fill="#c6cfa8" /></g>)}
          <g stroke="#34452b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M150 161l-9 43h-16v7h25l12-38 10 38h25v-7h-16l-7-43" fill="#43553a" />
            <path d="M145 115q15-9 30 0l8 49q-22 8-46 0z" fill="#73855c" />
            <path d="M151 115l9 15 9-15M160 131v30" fill="none" />
            <path d="M150 114v-12h20v12" fill="#c6cfa8" />
            <image href={faceUrl} x="127" y="51" width="66" height="82" preserveAspectRatio="xMidYMin slice" clipPath="url(#catch-face)" />
            <path d={`M${lane % 2 ? 172 : 148} 124L${lane % 2 ? 189 : 131} ${lane < 2 ? 100 : 153}L${lane % 2 ? 198 : 122} ${lane < 2 ? 91 : 187}`} fill="none" strokeWidth="8" />
          </g>
          <g transform={`translate(${lane % 2 ? 198 : 122} ${lane < 2 ? 91 : 187})`} stroke="#34452b" strokeWidth="2" fill="#91a078">
            <path d="M-15-3q15-27 30 0" fill="none" /><path d="M-19-3h38l-5 22h-28z" /><path d="M-12 4h24m-22 7h20M-7-2l2 20M2-2v20M10-2l-3 20" fill="none" strokeWidth="1" />
          </g>
          {view.eggs.map((egg) => {
            const x = egg.lane % 2 ? 301 - egg.progress * 103 : 19 + egg.progress * 103;
            const y = (egg.lane < 2 ? 43 : 139) + egg.progress * 48;
            return <g key={egg.id} transform={`translate(${x} ${y}) rotate(${egg.progress * (egg.lane % 2 ? -540 : 540)})`}><path d="M0-9c-5 0-8 9-6 13 2 5 10 5 12 0 2-4-1-13-6-13z" fill="#edf0d1" stroke="#34452b" strokeWidth="1.5" /><path d="M-3-2v4" fill="none" stroke="#82916a" /></g>;
          })}
        </svg>
        {ended && <div className="catch-game-over" aria-live="assertive"><strong>GAME OVER</strong><span>НАЖМИ «ЕЩЁ РАЗ»</span></div>}
      </div>
      <div className="catch-hardware">{[0, 1].map((side) => <div className="catch-button-pair" key={side}>{[side, side + 2].map((index) => <button key={index} className="catch-pad" aria-label={positions[index]} aria-pressed={lane === index} onPointerDown={() => choose(index)} onClick={() => choose(index)}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 24V8h16M8 8l17 17" transform={`rotate(${[0, 90, -90, 180][index]} 16 16)`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}</div>)}<div className="catch-speaker" aria-hidden="true"><i /><i /><i /><i /></div></div>
    </div>
    <p className="catch-help" role="status">{ended ? `Миша спас ${view.score} яиц.` : playing ? active ? 'Лови яйца: нажимай четыре кнопки на приставке.' : 'Игра на паузе.' : 'Четыре направления. Три промаха. Все яйца — на тебе.'}</p>
    <div className="catch-actions"><button className="misha-button" onClick={playing ? () => setPlaying(false) : ended || !world.current.id ? start : () => { setPlaying(true); playMusic(); }}>{playing ? 'Пауза' : ended ? 'Ещё раз' : world.current.id ? 'Продолжить' : 'Поехали!'}</button><button className="catch-sound" aria-pressed={!muted} onClick={() => { setMuted((value) => !value); playMusic(); }}>{muted ? 'Включить музыку' : 'Выключить музыку'}</button></div>
  </div>;
}
