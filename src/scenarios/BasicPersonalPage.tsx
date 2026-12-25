import { PersonalTrack } from '../components/PersonalTrack';
import { personalTracks } from '../content/personalTracks';
import { useEffect, useRef, useState } from 'react';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { AchievementGallery } from '../components/AchievementGallery';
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
  vova: 'Пусть будет что играть, с кем смеяться и к кому возвращаться. Это мой новогодний подарок тебе.',
  vlad: 'Влад, этот проект — про тебя: архитектуру, большие планы и спокойствие среди дедлайнов. С Новым годом!',
  tanya: 'Тань, теперь моя очередь дарить что-то странное. Для музыки, новых идей и подарков, к которым невозможно подготовиться.',
  milana: 'Милан, за твою энергию, тренировки с Таней и наши общие истории. Это мой новогодний подарок тебе.',
};

export default function BasicPersonalPage({ scenario }: { scenario: Scenario }) {
  const baltikaAudio = useRef<HTMLAudioElement>(null);
  const viewport = useRef<HTMLDivElement>(null); const [active, setActive] = useState(0); const photos = basicMedia[scenario.id] ?? [];
  useEffect(() => { const root = viewport.current; if (!root) return; const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.frame)); }), { root, rootMargin: '-45% 0px -45% 0px' }); root.querySelectorAll('[data-frame]').forEach((frame) => observer.observe(frame)); return () => observer.disconnect(); }, []);
  function goTo(index: number) { viewport.current?.querySelector<HTMLElement>(`[data-frame="${index}"]`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); }
  const hasTrack = Boolean(personalTracks[scenario.id]);
  const photoIndex = hasTrack ? 2 : 1;
  const gameIndex = photoIndex + 1;
  const hasQuiz = scenario.id === 'tanya';
  const hasGame = hasQuiz || scenario.id === 'vova';
  const hasAchievements = scenario.id === 'vova';
  const baltikaIndex = (hasGame ? gameIndex + 1 : photoIndex + 1) + Number(hasAchievements);
  const frameCount = baltikaIndex + 2;
  const baltikaActive = active === baltikaIndex;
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
    <section className="film-frame film-opening" data-frame={0} data-active={active === 0}><div className="film-backdrop" aria-hidden="true">2027</div><div className="frame-content"><p className="eyebrow">✦ Новогодняя история / 2027</p><h1>{scenario.title}</h1><p className="lead">{introductions[scenario.id]}</p><p className="holiday-note">{scenario.id === 'vova' ? 'С новым годом, родной!' : `С Новым годом, ${scenario.name}!`}</p></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(1)}><span>↓</span></button></section>
    {hasTrack && <section className="film-frame" data-frame={1} data-active={active === 1}><PersonalTrack person={scenario.id} active={active === 1} /><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(photoIndex)}><span>↓</span></button></section>}
    <section className="film-frame basic-photos" data-frame={photoIndex} data-active={active === photoIndex}><div className="frame-content"><p className="eyebrow">0{photoIndex + 1} / Капсула времени</p><h2>Наши<br /><em>моменты.</em></h2><PhotoGallery photos={photos} description={`Фотография ${scenario.name}`} /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(photoIndex + 1)}><span>↓</span></button></section>
    {hasQuiz && <section className="film-frame" data-frame={gameIndex} data-active={active === gameIndex}><div className="frame-content"><p className="eyebrow">0{gameIndex + 1} / Интерактив</p><GuessShapovalov /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(gameIndex + 1)}><span>↓</span></button></section>}
    {scenario.id === 'vova' && <section className="film-frame" data-frame={gameIndex} data-active={active === gameIndex}><div className="frame-content"><p className="eyebrow">0{gameIndex + 1} / Интерактив</p><h2>Дойти до<br /><em>музыкалки.</em></h2><HearthPlatformer active={active === gameIndex} /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(gameIndex + 1)}><span>↓</span></button></section>}
    {hasAchievements && <section className="film-frame film-achievement" data-frame={3} data-active={active === 3}><div className="frame-content"><p className="eyebrow">04 / Достижения</p><h2>Достижения<br /><em>прошедшего года.</em></h2><AchievementGallery items={scenario.achievements} active={active === 3} /></div><button className="film-next" aria-label="Следующая глава" onClick={() => goTo(baltikaIndex)}><span>↓</span></button></section>}
    <section className="film-frame baltika-frame" data-frame={baltikaIndex} data-active={active === baltikaIndex} aria-labelledby="baltika-title"><LoopingVideo className="baltika-video" src={baltikaVideo} active={active === baltikaIndex} /><audio ref={baltikaAudio} src={baltikaMusic} loop preload="auto" /><h2 className="baltika-title" id="baltika-title">Легенды Балтики</h2></section>
    <section className="film-frame film-ending" data-frame={baltikaIndex + 1} data-active={active === baltikaIndex + 1}><div className="frame-content"><p className="eyebrow">0{frameCount} / Поздравление</p><h2>С Новым<br /><em>годом.</em></h2><div className="basic-video-placeholder" aria-label="Место для видео-поздравления" /></div><button className="film-next" aria-label="В начало" onClick={() => goTo(0)}><span>↑</span></button></section>
  </div></div>;
}
