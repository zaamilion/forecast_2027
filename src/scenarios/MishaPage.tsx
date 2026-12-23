import { useEffect, useRef, useState } from 'react';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { AchievementGallery } from '../components/AchievementGallery';
import { PhotoGallery } from '../components/PhotoGallery';
import { mishaPhotos } from '../content/mishaMedia';
import { CatchEggs } from '../activities/CatchEggs';
import videoUrl from '../shared/misha/video.mp4';
import type { Scenario } from './types';
import '../styles/misha.css';

const chapters = ['Личное обращение', 'Следующий уровень', 'Капсула времени', 'Видео', 'Игра', 'Достижения', 'Поздравление'];

export default function MishaPage({ scenario }: { scenario: Scenario }) {
  const viewport = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [wish, setWish] = useState(() => {
    try { return localStorage.getItem('forecast-2027:misha:music-wish') ?? ''; }
    catch { return ''; }
  });
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.muted = false;
    player.volume = 1;
    if (active === 3) void player.play().catch(() => {});
    else player.pause();
    return () => player.pause();
  }, [active]);

  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.frame));
      }
    }, { root, rootMargin: '-45% 0px -45% 0px' });
    root.querySelectorAll('[data-frame]').forEach((frame) => observer.observe(frame));
    return () => observer.disconnect();
  }, []);

  function goTo(index: number) {
    viewport.current?.querySelector<HTMLElement>(`[data-frame="${index}"]`)?.scrollIntoView({
      block: 'start',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function next(index: number) {
    return <button className="film-next" aria-label={index === chapters.length - 1 ? 'В начало истории' : 'Следующая глава'} onClick={() => goTo((index + 1) % chapters.length)}><span aria-hidden="true">{index === chapters.length - 1 ? '↑' : '↓'}</span></button>;
  }

  return <div className="film misha-film">
    <HolidayAtmosphere />
    <div className="misha-stars" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <span key={index} style={{ left: `${(index * 37 + 5) % 100}%`, top: `${(index * 23) % 100}%`, fontSize: `${10 + index % 4 * 5}px`, animationDelay: `${-index * 1.7}s`, animationDuration: `${12 + index % 7}s` }}>{index % 3 === 0 ? '✧' : '✦'}</span>)}</div>
    <div className="film-top"><span>Миша / Гнесинский уровень</span><span aria-live="polite">0{active + 1} / 07</span></div>
    <div className="film-viewport" ref={viewport} tabIndex={0} aria-label="Новогодняя история Миши">
      <section className="film-frame film-opening" data-frame={0} data-active={active === 0} aria-labelledby="misha-title">
        <div className="frame-content">
          <p className="eyebrow">01 / Личное обращение</p>
          <div className="misha-console" aria-hidden="true"><div className="misha-lcd"><span>PLAYER 01 · МИША</span><div className="misha-accordion"><i /><b>≋</b><i /></div><strong>ГНЕСИНКА<br />ДОСТУП ОТКРЫТ</strong><span>LEVEL 2027</span></div><div className="misha-console-buttons"><span>✚</span><span>● ●</span></div></div>
          <h1 id="misha-title">Меха раскрыты.<br /><em>Уровень пройден.</em></h1>
          <p className="lead">Миш, с поступлением в Гнесинку! Между музыкой, учёбой и деревенским вайбом — эта маленькая история для тебя.</p>
          <p className="holiday-note">С Новым годом, брат!</p>
        </div>{next(0)}
      </section>
      <section className="film-frame misha-next-level" data-frame={1} data-active={active === 1} aria-labelledby="misha-wish-title">
        <div className="frame-content"><p className="eyebrow">02 / До следующего уровня</p><h2 id="misha-wish-title">Что сыграем<br /><em>через год?</em></h2><p className="lead">Что ты хочешь научиться играть к следующему декабрю?</p>
          <form className="misha-wish" onSubmit={(event) => {
            event.preventDefault();
            if (!wish.trim()) return;
            try {
              localStorage.setItem('forecast-2027:misha:music-wish', wish.trim());
              setSaved(true); setSaveError(false);
            } catch { setSaveError(true); setSaved(false); }
          }}><label htmlFor="misha-wish">Твоя музыкальная цель на 2027</label><textarea id="misha-wish" value={wish} maxLength={400} rows={4} required onChange={(event) => { setWish(event.target.value); setSaved(false); setSaveError(false); }} /><button className="misha-button" disabled={!wish.trim()}>Сохранить цель ✦</button><p className="media-note" role="status">{saveError ? 'Не получилось сохранить. Браузер ограничил доступ к хранилищу.' : saved ? 'Цель сохранена в этом браузере. До следующего декабря!' : 'Запись останется только в этом браузере.'}</p></form>
        </div>{next(1)}
      </section>
      <section className="film-frame misha-capsule" data-frame={2} data-active={active === 2} aria-labelledby="misha-photos-title"><div className="frame-content"><p className="eyebrow">03 / Капсула времени</p><h2 id="misha-photos-title">Наши<br /><em>моменты.</em></h2><PhotoGallery photos={mishaPhotos} description="Воспоминание Миши" /></div>{next(2)}</section>
      <section className="film-frame misha-video-frame" data-frame={3} data-active={active === 3} aria-label="Видео для Миши на весь экран" onPointerDown={() => { if (active === 3) void video.current?.play().catch(() => {}); }} onKeyDown={(event) => { if (active === 3 && (event.key === 'Enter' || event.key === ' ')) void video.current?.play().catch(() => {}); }}>
        <video ref={video} className="misha-video" src={videoUrl} playsInline loop preload="metadata" aria-label="Видео для Миши" />
        {next(3)}
      </section>
      <section className="film-frame" data-frame={4} data-active={active === 4} aria-labelledby="misha-game-title"><div className="frame-content"><p className="eyebrow">05 / Интерактив</p><h2 id="misha-game-title">Ну, Миша,<br /><em>погоди!</em></h2><CatchEggs active={active === 4} /></div>{next(4)}</section>
      <section className="film-frame film-achievement" data-frame={5} data-active={active === 5} aria-labelledby="misha-achievements-title"><div className="frame-content"><p className="eyebrow">06 / Достижения</p><h2 id="misha-achievements-title">Достижения<br /><em>прошедшего года.</em></h2><AchievementGallery items={scenario.achievements} active={active === 5} /></div>{next(5)}</section>
      <section className="film-frame film-ending" data-frame={6} data-active={active === 6} aria-labelledby="misha-greeting-title"><div className="ending-star" aria-hidden="true">✳</div><div className="frame-content"><p className="eyebrow">07 / Самое главное</p><h2 id="misha-greeting-title">Дальше —<br /><em>твоя музыка.</em></h2><p className="lead">{scenario.greeting}</p><p className="signature">С теплом, в твой 2027 ✦</p></div>{next(6)}</section>
    </div>
  </div>;
}
