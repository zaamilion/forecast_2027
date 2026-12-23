import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import trackUrl from '../shared/makeev/MYLOVE.mp3';
import { TerminalEntry } from '../components/TerminalEntry';
import { resolveInvitation } from '../content/invitations';
import { scenarios } from '../content/scenarios';
import { saveOpened } from '../shared/progress';

const PersonalPage = lazy(() => import('../scenarios/PersonalPage'));
const ArtemPage = lazy(() => import('../scenarios/ArtemPage'));
const MishaPage = lazy(() => import('../scenarios/MishaPage'));

function Experience({ hash }: { hash: string }) {
  const invitation = resolveInvitation(hash);
  const scenario = scenarios.find((item) => item.id === invitation?.scenarioId);
  const [personal, setPersonal] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const startMusic = useCallback(() => {
    if (scenario?.id !== 'artem' || !audio.current) return;
    audio.current.volume = 1;
    void audio.current.play().catch(() => {});
  }, [scenario]);
  function prepareMusic() {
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
    {scenario?.id === 'artem' && <audio ref={audio} src={trackUrl} preload="auto" />}
    {!invitation || !scenario ? <section className="terminal terminal-not-found"><div className="crt-noise" aria-hidden="true" /><div className="terminal-body"><h1 className="glitch-title" data-text="404">404</h1><p>НЕ НАЙДЕНО</p></div></section> : personal ? <Suspense fallback={<div className="story-loading-background" aria-label="Загрузка истории" role="status" />}>{scenario.id === 'artem' ? <ArtemPage scenario={scenario} onTrackEnter={startMusic} /> : scenario.id === 'misha' ? <MishaPage scenario={scenario} /> : <PersonalPage scenario={scenario} />}</Suspense> : <TerminalEntry personalName={invitation.personalName} onComplete={openPersonal} onPrepare={prepareMusic} />}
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




