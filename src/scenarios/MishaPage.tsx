import { useEffect, useRef, useState } from 'react';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { AchievementGallery } from '../components/AchievementGallery';
import { PhotoGallery } from '../components/PhotoGallery';
import { mishaPhotos } from '../content/mishaMedia';
import { CatchEggs } from '../activities/CatchEggs';
import videoUrl from '../shared/misha/video.mp4';
import type { Scenario } from './types';
import '../styles/misha.css';

const chapters = ['Личное обращение', 'Капсула времени', 'Видео', 'Игра', 'Достижения', 'Поздравление'];

export default function MishaPage({ scenario }: { scenario: Scenario }) {
  const viewport = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.muted = false;
    player.volume = 1;
    if (active === 2) void player.play().catch(() => {});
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
    <div className="film-top"><span>Миша / Гнесинский уровень</span><span aria-live="polite">0{active + 1} / 06</span></div>
    <div className="film-viewport" ref={viewport} tabIndex={0} aria-label="Новогодняя история Миши">
      <section className="film-frame film-opening" data-frame={0} data-active={active === 0} aria-labelledby="misha-title">
        <div className="film-backdrop" aria-hidden="true">2027</div>
        <div className="frame-content"><p className="eyebrow">01 / Личное обращение</p><h1 id="misha-title">Это не прогноз —<br /><em>это поздравление.</em></h1><p className="lead">Миша, за все тёплые моменты.</p><p className="holiday-note">С Новым годом, дорогой!</p></div>{next(0)}
      </section>
      <section className="film-frame misha-capsule" data-frame={1} data-active={active === 1} aria-labelledby="misha-photos-title"><div className="frame-content"><p className="eyebrow">02 / Капсула времени</p><h2 id="misha-photos-title">Наши<br /><em>моменты.</em></h2><PhotoGallery photos={mishaPhotos} description="Воспоминание Миши" /></div>{next(1)}</section>
      <section className="film-frame misha-video-frame" data-frame={2} data-active={active === 2} aria-label="Видео для Миши на весь экран" onPointerDown={() => { if (active === 2) void video.current?.play().catch(() => {}); }} onKeyDown={(event) => { if (active === 2 && (event.key === 'Enter' || event.key === ' ')) void video.current?.play().catch(() => {}); }}>
        <video ref={video} className="misha-video" src={videoUrl} playsInline loop preload="metadata" aria-label="Видео для Миши" />
        {next(2)}
      </section>
      <section className="film-frame" data-frame={3} data-active={active === 3} aria-labelledby="misha-game-title"><div className="frame-content"><p className="eyebrow">04 / Интерактив</p><h2 id="misha-game-title">Ну, Миша,<br /><em>погоди!</em></h2><CatchEggs active={active === 3} /></div>{next(3)}</section>
      <section className="film-frame film-achievement" data-frame={4} data-active={active === 4} aria-labelledby="misha-achievements-title"><div className="frame-content"><p className="eyebrow">05 / Достижения</p><h2 id="misha-achievements-title">Достижения<br /><em>прошедшего года.</em></h2><AchievementGallery items={scenario.achievements} active={active === 4} /></div>{next(4)}</section>
      <section className="film-frame film-ending" data-frame={5} data-active={active === 5} aria-labelledby="misha-greeting-title"><div className="ending-star" aria-hidden="true">✳</div><div className="frame-content"><p className="eyebrow">06 / Самое главное</p><h2 id="misha-greeting-title">Дальше —<br /><em>твоя музыка.</em></h2><div className="misha-greeting-video" role="img" aria-label="Место для видео поздравления"></div></div>{next(5)}</section>
    </div>
  </div>;
}
