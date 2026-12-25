import { PersonalTrack } from '../components/PersonalTrack';
import { personalTracks } from '../content/personalTracks';
import { useEffect, useRef, useState } from 'react';
import type { Scenario } from './types';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { AchievementGallery } from '../components/AchievementGallery';

export default function PersonalPage({ scenario }: { scenario: Scenario }) {
  const viewport = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const hasTrack = Boolean(personalTracks[scenario.id]);
  const achievementIndex = hasTrack ? 2 : 1;
  const total = hasTrack ? 4 : 3;

  useEffect(() => {
    const root = viewport.current;
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.frame));
      }
    }, { root, rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    root.querySelectorAll('[data-frame]').forEach((frame) => observer.observe(frame));
    return () => observer.disconnect();
  }, []);

  function goTo(index: number) {
    viewport.current?.querySelector<HTMLElement>(`[data-frame="${index}"]`)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  }

  return (
    <div className="film">
      <HolidayAtmosphere />
      <div className="film-top"><span>Личная история / {scenario.name}</span><span aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span></div>
      <div className="film-viewport" ref={viewport} tabIndex={0} aria-label="Личная история. Листай вниз, чтобы сменить сцену.">
        <section className="film-frame film-opening" data-frame={0} data-active={active === 0} aria-labelledby="story-title">
          <div className="film-backdrop" aria-hidden="true"><span>20</span><span>27</span></div>
          <div className="frame-content"><p className="eyebrow">✦ Новогодняя история / 2027</p><h1 id="story-title">{scenario.title}<span className="accent">.</span></h1><p className="lead">{scenario.subtitle}</p><p className="holiday-note">Пусть дальше будет больше хорошего.</p></div>
          <button className="film-next" aria-label="Следующая глава" onClick={() => goTo(1)}><span aria-hidden="true">↓</span></button>
        </section>
        {hasTrack && <section className="film-frame" data-frame={1} data-active={active === 1}><PersonalTrack person={scenario.id} active={active === 1} /><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(achievementIndex)}><span>↓</span></button></section>}
          <section className="film-frame film-achievement" data-frame={achievementIndex} data-active={active === achievementIndex} aria-labelledby="achievements-title">
            <div className="frame-number" aria-hidden="true">01</div>
            <div className="frame-content"><p className="eyebrow">То, что хочется сохранить</p><div className="film-rule" /><h2 id="achievements-title">Твои достижения.</h2><AchievementGallery items={scenario.achievements} active={active === achievementIndex} /></div>
            <button className="film-next" onClick={() => goTo(total - 1)}>Продолжение <span>↓</span></button>
          </section>
        <section className="film-frame film-ending" data-frame={total - 1} data-active={active === total - 1} aria-labelledby="greeting-title">
          <div className="ending-star" aria-hidden="true">✳</div>
          <div className="frame-content"><p className="eyebrow">Самое главное</p><h2 id="greeting-title">С Новым<br /><em>годом.</em></h2><p className="lead">{scenario.greeting}</p><p className="signature">С теплом, в твой 2027 ✦</p></div>
          <button className="film-next" onClick={() => goTo(0)}>Прожить ещё раз <span>↑</span></button>
        </section>
      </div>
    </div>
  );
}

