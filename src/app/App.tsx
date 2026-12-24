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
    let targetVolume = .3;
    let stopped = false;
    function update() {
      const blocked = [...players].some((player) => !player.paused && !player.ended && !player.muted && player.volume > 0);
      const target = blocked ? 0 : .3;
      if (target === targetVolume) return;
      targetVolume = target;
      cancelAnimationFrame(fadeFrame);
      const background = ambience.current;
      if (!background) return;
      const from = background.volume;
      const start = performance.now();
      function fade(now: number) {
        if (stopped || !background) return;
        const progress = Math.min(1, (now - start) / (target === 0 ? 300 : 900));
        background.volume = from + (target - from) * progress;
        if (progress < 1) fadeFrame = requestAnimationFrame(fade);
      }
      fadeFrame = requestAnimationFrame(fade);
    }
    function onMedia(event: Event) {
      const player = event instanceof CustomEvent ? event.detail : event.target;
      if (!(player instanceof HTMLMediaElement) || player === ambience.current) return;
      players.add(player);
      update();
    }
    const events = ['playing', 'pause', 'ended', 'volumechange', 'emptied'];
    events.forEach((event) => document.addEventListener(event, onMedia, true));
    window.addEventListener('forecast-media', onMedia);
    return () => {
      stopped = true;
      cancelAnimationFrame(fadeFrame);
      events.forEach((event) => document.removeEventListener(event, onMedia, true));
      window.removeEventListener('forecast-media', onMedia);
    };
  }, []);
  const startMusic = useCallback(() => {
    if (scenario?.id !== 'artem' || !audio.current) return;
    audio.current.volume = 1;
    void audio.current.play().catch(() => {});
  }, [scenario]);
  function prepareMusic() {
    if (ambience.current) {
      const background = ambience.current;
      background.volume = 0;
      void background.play().then(() => { background.pause(); background.currentTime = 0; background.volume = .3; }).catch(() => {});
    }
    if (scenario?.id !== 'artem' || !audio.current) return;
    const player = audio.current;
    player.volume = 0;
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
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return <Experience key={hash} hash={hash} />;
}




