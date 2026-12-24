import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import trackUrl from '../shared/makeev/MYLOVE.mp3';
import metelUrl from '../shared/metel.mp3';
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
  const otherMusicStarted = useRef(false);
  const startAmbience = useCallback(() => {
    if (ambienceStarted.current || otherMusicStarted.current || !ambience.current) return;
    ambienceStarted.current = true;
    ambience.current.volume = .5;
    void ambience.current.play().catch(() => { ambienceStarted.current = false; });
  }, []);
  useEffect(() => {
    function onPlaying(event: Event) {
      const player = event.target;
      if (!(player instanceof HTMLMediaElement) || player === ambience.current || player.muted || player.volume === 0) return;
      otherMusicStarted.current = true;
      ambience.current?.pause();
    }
    document.addEventListener('playing', onPlaying, true);
    return () => document.removeEventListener('playing', onPlaying, true);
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
      void background.play().then(() => { background.pause(); background.currentTime = 0; background.volume = .5; }).catch(() => {});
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
    {scenario && <audio ref={ambience} src={metelUrl} preload="auto" />}
    {scenario?.id === 'artem' && <audio ref={audio} src={trackUrl} preload="auto" />}
    {!invitation || !scenario ? <section className="terminal terminal-not-found"><div className="crt-noise" aria-hidden="true" /><div className="terminal-body"><h1 className="glitch-title" data-text="404">404</h1><p>НЕ НАЙДЕНО</p></div></section> : personal ? <Suspense fallback={<div className="story-loading-background" aria-label="Загрузка истории" role="status" />}>{scenario.id === 'artem' ? <ArtemPage scenario={scenario} onTrackEnter={startMusic} /> : scenario.id === 'misha' ? <MishaPage scenario={scenario} /> : ['vova', 'vlad', 'milana', 'tanya'].includes(scenario.id) ? <BasicPersonalPage scenario={scenario} /> : <PersonalPage scenario={scenario} />}</Suspense> : <TerminalEntry personalName={invitation.personalName} onComplete={openPersonal} onPrepare={prepareMusic} onHeadphonesComplete={startAmbience} />}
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




