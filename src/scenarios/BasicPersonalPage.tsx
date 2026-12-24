import { useEffect, useRef, useState } from 'react';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { PhotoGallery } from '../components/PhotoGallery';
import { LoopingVideo } from '../components/LoopingVideo';
import { GuessShapovalov } from '../activities/GuessShapovalov';
import { HearthPlatformer } from '../activities/HearthPlatformer';
import { basicMedia } from '../content/basicMedia';

import baltikaVideo from '../shared/baltika.mp4';
import baltikaMusic from '../shared/baltika.mp3';
import type { Scenario } from './types';
import '../styles/basic-personal.css';

const introductions: Record<string, string> = {
  vova: 'Вов, пусть будет что играть, с кем смеяться и к кому возвращаться. Это мой новогодний подарок тебе.',
  vlad: 'Влад, этот проект — про тебя: архитектуру, большие планы и спокойствие среди дедлайнов. С Новым годом!',
  tanya: 'Тань, теперь моя очередь дарить что-то странное. Для музыки, новых идей и подарков, к которым невозможно подготовиться.',
  milana: 'Милан, за твою энергию, тренировки с Таней и наши общие истории. Это мой новогодний подарок тебе.',
};

export default function BasicPersonalPage({ scenario }: { scenario: Scenario }) {
  const baltikaAudio = useRef<HTMLAudioElement>(null);
  const viewport = useRef<HTMLDivElement>(null); const [active, setActive] = useState(0); const photos = basicMedia[scenario.id] ?? [];
  useEffect(() => { const root = viewport.current; if (!root) return; const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.frame)); }), { root, rootMargin: '-45% 0px -45% 0px' }); root.querySelectorAll('[data-frame]').forEach((frame) => observer.observe(frame)); return () => observer.disconnect(); }, []);
  function goTo(index: number) { viewport.current?.querySelector<HTMLElement>(`[data-frame="${index}"]`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); }
  const hasQuiz = scenario.id === 'tanya';
  const hasGame = hasQuiz || scenario.id === 'vova';
  const frameCount = hasGame ? 5 : 4;
  const baltikaActive = active === (hasGame ? 3 : 2);
  useEffect(() => {
    const player = baltikaAudio.current;
    if (!player) return;
    if (baltikaActive) {
      player.currentTime = 0;
      void player.play().catch(() => {});
    } else player.pause();
    return () => player.pause();
  }, [baltikaActive]);
  return <div className={`film basic-personal basic-${scenario.id}`}><HolidayAtmosphere /><div className="film-top"><span>{scenario.name} / 2027</span><span>0{active + 1} / 0{frameCount}</span></div><div className="film-viewport" ref={viewport} tabIndex={0}>
    <section className="film-frame film-opening" data-frame={0} data-active={active === 0}><div className="film-backdrop" aria-hidden="true">2027</div><div className="frame-content"><p className="eyebrow">✦ Новогодняя история / 2027</p><h1>{scenario.title}</h1><p className="lead">{introductions[scenario.id]}</p><p className="holiday-note">С Новым годом, {scenario.name}!</p></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(1)}><span>↓</span></button></section>
    <section className="film-frame basic-photos" data-frame={1} data-active={active === 1}><div className="frame-content"><p className="eyebrow">02 / Капсула времени</p><h2>Наши<br /><em>моменты.</em></h2><PhotoGallery photos={photos} description={`Фотография ${scenario.name}`} /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(2)}><span>↓</span></button></section>
    {hasQuiz && <section className="film-frame" data-frame={2} data-active={active === 2}><div className="frame-content"><p className="eyebrow">03 / Интерактив</p><GuessShapovalov /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(3)}><span>↓</span></button></section>}
    {scenario.id === 'vova' && <section className="film-frame" data-frame={2} data-active={active === 2}><div className="frame-content"><p className="eyebrow">03 / Интерактив</p><h2>Дойти до<br /><em>музыкалки.</em></h2><HearthPlatformer active={active === 2} /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(3)}><span>↓</span></button></section>}
    <section className="film-frame baltika-frame" data-frame={hasGame ? 3 : 2} data-active={active === (hasGame ? 3 : 2)} aria-labelledby="baltika-title"><LoopingVideo className="baltika-video" src={baltikaVideo} active={active === (hasGame ? 3 : 2)} /><audio ref={baltikaAudio} src={baltikaMusic} loop preload="auto" /><h2 className="baltika-title" id="baltika-title">Легенды Балтики</h2></section>
    <section className="film-frame film-ending" data-frame={hasGame ? 4 : 3} data-active={active === (hasGame ? 4 : 3)}><div className="frame-content"><p className="eyebrow">0{hasGame ? 5 : 4} / Поздравление</p><h2>С Новым<br /><em>годом.</em></h2><div className="basic-video-placeholder" aria-label="Место для видео-поздравления" /></div><button className="film-next" aria-label="В начало" onClick={() => goTo(0)}><span>↑</span></button></section>
  </div></div>;
}
