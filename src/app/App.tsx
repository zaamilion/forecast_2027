import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import trackUrl from '../shared/makeev/MYLOVE.mp3';
import backgroundUrl from '../shared/background.mp3';
import { TerminalEntry } from '../components/TerminalEntry';
import { resolveInvitation } from '../content/invitations';
import { scenarios } from '../content/scenarios';
import { saveOpened } from '../shared/progress';

const PersonalPage = lazy(() => import('../scenarios/PersonalPage'));
const ArtemPage = lazy(() => import('../scenarios/ArtemPage'));
const MishaPage = lazy(() => import('../scenarios/MishaPage'));
const BasicPersonalPage = lazy(() => import('../scenarios/BasicPersonalPage'));

function Experience({ hash }: { hash: string }) {
  const invitation = resolveInvitation(hash);
  const scenario = scenarios.find((item) => item.id === invitation?.scenarioId);
  const [personal, setPersonal] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const ambience = useRef<HTMLAudioElement>(null);
  const ambienceStarted = useRef(false);
  const startAmbience = useCallback(() => {
    if (ambienceStarted.current || !ambience.current) return;
    ambienceStarted.current = true;
    ambience.current.volume = .3;
    void ambience.current.play().catch(() => { ambienceStarted.current = false; });
  }, []);
  useEffect(() => {
    const players = new Set<HTMLMediaElement>();
    let fadeFrame = 0;
    let restoreTimer = 0;
    let blockedBefore: boolean | undefined;
    let disposed = false;
    function update() {
      const background = ambience.current;
      if (!background || !ambienceStarted.current) return;
      document.querySelectorAll<HTMLMediaElement>('audio, video').forEach((player) => {
        if (player !== background) players.add(player);
      });
      const blocked = [...players].some((player) => !player.paused && !player.ended && !player.muted);
      if (blocked === blockedBefore) {
        if (blocked) { background.muted = true; background.pause(); }
        if (!blocked && background.paused) void background.play().catch(() => {});
        return;
      }
      blockedBefore = blocked;
      cancelAnimationFrame(fadeFrame);
      window.clearTimeout(restoreTimer);
      if (blocked) {
        background.muted = true;
        background.pause();
        background.volume = 0;
        return;
      }
      restoreTimer = window.setTimeout(() => {
        if (disposed) return;
        background.volume = 0;
        background.muted = false;
        void background.play().then(() => {
          if (disposed || blockedBefore) { background.pause(); return; }
          const began = performance.now();
          function fade(now: number) {
            if (disposed || blockedBefore || !background) return;
            const progress = Math.min(1, (now - began) / 900);
            background.volume = .3 * progress;
            if (progress < 1) fadeFrame = requestAnimationFrame(fade);
          }
          fadeFrame = requestAnimationFrame(fade);
        }).catch(() => {});
      }, 120);
    }
    function onMedia(event: Event) {
      const player = event instanceof CustomEvent ? event.detail : event.target;
      if (!(player instanceof HTMLMediaElement) || player === ambience.current) return;
      players.add(player);
      update();
    }
    const events = ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied', 'error'];
    events.forEach((event) => document.addEventListener(event, onMedia, true));
    window.addEventListener('forecast-media', onMedia);
    const poll = window.setInterval(update, 200);
    const retry = () => update();
    document.addEventListener('pointerup', retry);
    return () => {
      disposed = true;
      cancelAnimationFrame(fadeFrame);
      window.clearTimeout(restoreTimer);
      window.clearInterval(poll);
      events.forEach((event) => document.removeEventListener(event, onMedia, true));
      window.removeEventListener('forecast-media', onMedia);
      document.removeEventListener('pointerup', retry);
      ambience.current?.pause();
    };
  }, []);
  const startMusic = useCallback((active: boolean) => {
    if (scenario?.id !== 'artem' || !audio.current) return;
    if (!active) { audio.current.pause(); return; }
    audio.current.muted = false;
    audio.current.volume = 1;
    void audio.current.play().catch(() => {});
  }, [scenario]);
  function prepareMusic() {
    if (ambience.current) {
      const background = ambience.current;
      background.muted = true;
      void background.play().then(() => { background.pause(); background.currentTime = 0; background.volume = .3; background.muted = false; }).catch(() => {});
    }
    if (scenario?.id !== 'artem' || !audio.current) return;
    const player = audio.current;
    player.muted = true;
    void player.play().then(() => { player.pause(); player.currentTime = 0; }).catch(() => {});
  }
  const openPersonal = useCallback(() => {
    if (!scenario) return;
    saveOpened(scenario.id);
    setPersonal(true);
    window.scrollTo({ top: 0 });
  }, [scenario]);

  return <div className="app" data-stage={personal ? 'personal' : 'terminal'} data-theme={personal ? scenario?.theme : 'default'}>
    {personal && <div className="personal-entry-veil" aria-hidden="true" />}
    {scenario && <audio ref={ambience} src={backgroundUrl} loop preload="auto" />}
    {scenario?.id === 'artem' && <audio ref={audio} src={trackUrl} preload="auto" />}
    {!invitation || !scenario ? <section className="terminal terminal-not-found"><div className="crt-noise" aria-hidden="true" /><div className="terminal-body"><h1 className="glitch-title" data-text="404">404</h1><p>НЕ НАЙДЕНО</p></div></section> : personal ? <Suspense fallback={<div className="story-loading-background" aria-label="Загрузка истории" role="status" />}>{scenario.id === 'artem' ? <ArtemPage scenario={scenario} onTrackEnter={startMusic} /> : scenario.id === 'misha' ? <MishaPage scenario={scenario} /> : ['vova', 'vlad', 'milana', 'tanya'].includes(scenario.id) ? <BasicPersonalPage scenario={scenario} /> : <PersonalPage scenario={scenario} />}</Suspense> : <TerminalEntry personalName={invitation.personalName} onComplete={openPersonal} onPrepare={prepareMusic} onHeadphonesStart={startAmbience} />}
  </div>;
}

export function App() {
  const [hash, setHash] = useState(window.location.pathname.split('/').filter(Boolean).at(-1) ?? '');
  useEffect(() => {
    const update = () => setHash(window.location.pathname.split('/').filter(Boolean).at(-1) ?? '');
    window.addEventListener('popstate', update);
    return () => window.removeEventListener('popstate', update);
  }, []);
  return <Experience key={hash} hash={hash} />;
}




