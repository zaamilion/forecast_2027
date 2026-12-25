import { useEffect, useRef } from 'react';
import { personalTracks } from '../content/personalTracks';
import '../styles/personal-track.css';

export function PersonalTrack({ person, active }: { person: string; active: boolean }) {
  const player = useRef<HTMLAudioElement>(null);
  const track = personalTracks[person];
  useEffect(() => {
    const audio = player.current;
    if (!audio) return;
    if (active) void audio.play().catch(() => {});
    else audio.pause();
    return () => audio.pause();
  }, [active]);
  return <div className="frame-content personal-track"><p className="eyebrow">02 / Трек уходящего года</p><img src={track.cover} alt={`Обложка ${track.artist} — ${track.title}`} /><h2>{track.title}</h2><p className="lead">{track.artist}</p><audio ref={player} src={track.audio} preload="metadata" /></div>;
}
