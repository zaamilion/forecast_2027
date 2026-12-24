import { useEffect, useRef } from 'react';

export function LoopingVideo({ src, active, className }: { src: string; active: boolean; className: string }) {
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const players = [first.current, second.current];
    if (!players[0] || !players[1]) return;
    const videos = players as [HTMLVideoElement, HTMLVideoElement];
    videos.forEach((video, index) => {
      video.pause();
      video.style.opacity = index === 0 ? '1' : '0';
      video.style.zIndex = index === 0 ? '-3' : '-2';
    });
    if (!active) return;
    videos.forEach((video) => { video.currentTime = 0; video.load(); });
    let current = 0;
    let blending = false;
    let frame = 0;
    let cancelled = false;
    let starting = false;

    function tick() {
      const outgoing = videos[current];
      const incoming = videos[1 - current];
      const duration = outgoing.duration;
      const fade = Math.min(1, duration / 3);
      if (Number.isFinite(duration) && duration > 0) {
        if (!blending && !starting && duration - outgoing.currentTime <= fade) {
          starting = true;
          incoming.currentTime = 0;
          incoming.style.zIndex = '-2';
          outgoing.style.zIndex = '-3';
          void incoming.play().then(() => {
            if (cancelled) { incoming.pause(); return; }
            blending = true;
            starting = false;
          }).catch(() => { starting = false; });
        }
        if (blending) {
          const progress = Math.min(1, incoming.currentTime / fade);
          incoming.style.opacity = String(progress);
          if (progress >= 1) {
            outgoing.pause();
            outgoing.style.opacity = '0';
            outgoing.currentTime = 0;
            current = 1 - current;
            blending = false;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    }
    let retryTimer = 0;
    const start = () => {
      if (cancelled) return;
      void videos[0].play().catch(() => { retryTimer = window.setTimeout(start, 250); });
    };
    videos[0].addEventListener('canplay', start, { once: true });
    start();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      videos[0].removeEventListener('canplay', start);
      cancelAnimationFrame(frame);
      videos.forEach((video) => video.pause());
    };
  }, [active, src]);

  return <>
    <video ref={first} className={className} src={src} muted playsInline preload="auto" aria-hidden="true" />
    <video ref={second} className={className} src={src} muted playsInline preload="auto" aria-hidden="true" style={{ opacity: 0 }} />
  </>;
}
