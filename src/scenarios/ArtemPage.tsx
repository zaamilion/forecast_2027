import { useEffect, useRef, useState } from 'react';
import { HolidayAtmosphere } from '../components/HolidayAtmosphere';
import { Runner } from '../activities/Runner';
import type { Scenario } from './types';
import '../styles/artem.css';
import coverUrl from '../shared/makeev/MYLOVE.webp';
import backgroundUrl from '../shared/makeev/makeev_background.webm';
import finalVideoUrl from '../shared/makeev/video.webm';
import { makeevPhotos } from '../content/makeevMedia';
import { PhotoGallery } from '../components/PhotoGallery';
import { AchievementGallery } from '../components/AchievementGallery';

const excuses = [
  'Сансаныч, я решил задачу, но ответ ушёл в комплексную плоскость.',
  'Домашка существует. Просто сегодня она вне области определения.',
  'Я не опоздал — моя система отсчёта немного отстаёт.',
  'Тетрадь дома проводит независимую проверку решения.',
  'Я готовился отвечать, но сработал принцип неопределённости.',
  'Сансаныч, домашка была настолько хороша, что её забрали на олимпиаду.',
  'Я нашёл решение во сне, но будильник не дал его записать.',
  'Решение есть, но поля этой тетради слишком узки для доказательства.',
  'Я принёс домашку в двоичной системе. Вот этот ноль — она.',
  'Я решил всё устно, а потом случайно выдохнул.',
  'Домашка ушла искать икс. Обещала вернуться к следующему уроку.',
  'Я проверял, существует ли жизнь без домашки. Эксперимент затянулся.',
  'Я сделал домашку заранее, но слишком заранее — ещё не на эту тему.',
  'Я хотел списать у будущего себя, но он тоже не сделал.',
  'Тетрадь зависла на обновлении. Пишет: «Не выключайте ученика».',
  'Я не прогулял. Просто посещаемость стремится к пятидесяти процентам.',
  'После побега из МИЭМ я по привычке убежал и от домашки.',
];

export default function ArtemPage({ scenario, onTrackEnter }: { scenario: Scenario; onTrackEnter: (active: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const backgroundVideo = useRef<HTMLVideoElement>(null);
  const finalVideo = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [excuse, setExcuse] = useState(-1);
  useEffect(() => {
    const video = backgroundVideo.current;
    if (!video) return;
    if (active === 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      void video.play().catch(() => {});
    } else video.pause();
    return () => video.pause();
  }, [active]);
  useEffect(() => {
    const video = finalVideo.current;
    if (!video) return;
    if (active === 6) void video.play().catch(() => {});
    else video.pause();
    return () => video.pause();
  }, [active]);
  useEffect(() => {
    onTrackEnter(active === 1);
    return () => onTrackEnter(false);
  }, [active, onTrackEnter]);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.frame)); });
    }, { root: root.current, rootMargin: '-45% 0px -45% 0px' });
    root.current?.querySelectorAll('[data-frame]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  function goTo(index: number) {
    root.current?.querySelector<HTMLElement>(`[data-frame="${index}"]`)?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function next(index: number) { return <button className="film-next" aria-label={index === 6 ? 'В начало истории' : 'Следующая глава'} onClick={() => goTo((index + 1) % 7)}>{index === 6 ? 'В начало истории' : null}<span aria-hidden="true">{index === 6 ? '↑' : '↓'}</span></button>; }

  return <div className="film artem-film"><HolidayAtmosphere />
    <div className="film-top"><span>Макеев Артём / 2027</span><span>{String(active + 1).padStart(2, '0')} / 07</span></div>
    <div className="film-viewport" ref={root} tabIndex={0} aria-label="Семь глав для Артёма. Листай вниз.">
      <section className="film-frame film-opening" data-frame={0} data-active={active === 0}><div className="film-backdrop" aria-hidden="true">2027</div><div className="frame-content"><p className="eyebrow">01 / Личное обращение</p><h1>До ЕГЭ полгода.<br /><em>Но это уже 2027</em></h1><p className="lead">Артём, это поздравление тебе. За школьную суету и всё, что понятно с полуслова.</p><p className="holiday-note">С новым годом, пацан!</p></div>{next(0)}</section>
      <section className="film-frame track-frame" data-frame={1} data-active={active === 1}><video className="track-background" ref={backgroundVideo} src={backgroundUrl} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} /><div className="track-shade" aria-hidden="true" /><div className="frame-content"><p className="eyebrow">02 / Трек уходящего года</p><img className="track-cover" src={coverUrl} alt="Обложка MYLOVE — Toxis" /><h2>MYLOVE</h2><p className="lead">Toxis</p></div>{next(1)}</section>
      <section className="film-frame capsule-frame" data-frame={2} data-active={active === 2}><div className="frame-content"><p className="eyebrow">03 / Капсула времени</p><h2>Сохранить.<br /><em>Не забывать.</em></h2><p className="lead">Инженерный класс и немного коллективного безумия.</p><PhotoGallery photos={makeevPhotos} /></div>{next(2)}</section>
      <section className="film-frame" data-frame={3} data-active={active === 3}><div className="frame-content"><p className="eyebrow">04 / Интерактив</p><h2>Убеги от<br /><em>Сансаныча.</em></h2><Runner active={active === 3} /></div>{next(3)}</section>
      <section className="film-frame film-achievement" data-frame={4} data-active={active === 4}><div className="frame-content"><p className="eyebrow">05 / Достижения</p><h2>Аттестат<br />не вместил.</h2><AchievementGallery items={scenario.achievements} active={active === 4} /></div>{next(4)}</section>
      <section className="film-frame" data-frame={5} data-active={active === 5}><div className="frame-content"><p className="eyebrow">06 / Спец блок</p><h2>Уважительная<br /><em>причина.</em></h2><p className="lead">Если Сансаныч всё-таки догнал, а домашки нет.</p><div className="excuse-card" role="status">{excuse < 0 ? 'Одна кнопка. Почти убедительное объяснение.' : excuses[excuse]}</div><button className="story-button" onClick={() => setExcuse((value) => (value + 1 + Math.floor(Math.random() * (excuses.length - 1))) % excuses.length)}>Сгенерировать отмазку ↗</button></div>{next(5)}</section>
      <section className="film-frame film-ending" data-frame={6} data-active={active === 6}><div className="frame-content"><p className="eyebrow">07 / Финальное видео</p><h2>Школьные годы.<br /><em>И всё впереди.</em></h2><video className="video-space" ref={finalVideo} src={finalVideoUrl} playsInline controls preload="metadata" aria-label="Личное поздравление для Артёма" /><p className="lead">{scenario.greeting}</p><p className="signature">С Новым годом, Артём ✦</p></div>{next(6)}</section>
    </div>
  </div>;
}


