import { useEffect, useRef, useState } from 'react';
import type { Achievement } from '../scenarios/types';
import { createRewardAudio, playRewardSound } from '../shared/rewardSound';
import '../styles/achievements.css';

function Badge({ item, index }: { item: Achievement; index: number }) {
  const [failed, setFailed] = useState(false);
  const image = item.image && (/^(?:https?:|data:|\/|\.\/)/.test(item.image) ? item.image : `${import.meta.env.BASE_URL}${item.image}`);
  return <div className={`achievement-badge${image && !failed ? ' achievement-badge-image' : ''}`}>{image && !failed ? <img src={image} alt="" onError={() => setFailed(true)} /> : <span className="badge-placeholder" aria-hidden="true"><span>✦</span><small>{String(index + 1).padStart(2, '0')}</small></span>}</div>;
}

function Description({ text }: { text: string }) {
  return <>{text.split(/~~(.*?)~~/g).map((part, index) => index % 2 ? <s key={index}>{part}</s> : part)}</>;
}

export function AchievementGallery({ items, active = false }: { items: Achievement[]; active?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [unlocked, setUnlocked] = useState<number[]>([]);
  const [silent, setSilent] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const autoOpened = useRef(false);

  useEffect(() => {
    if (!active || autoOpened.current || !items.length) return;
    autoOpened.current = true;
    reveal(0);
  }, [active, items]);

  useEffect(() => () => { audio.current?.pause(); }, []);
  useEffect(() => {
    if (selected === null) { dialog.current?.close(); trigger.current?.focus(); }
    else if (!dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  function reveal(index: number) {
    setSelected(index);
    setUnlocked((previous) => previous.includes(index) ? previous : [...previous, index]);
    try {
      audio.current ??= createRewardAudio();
      void playRewardSound(audio.current).then(() => setSilent(false)).catch(() => setSilent(true));
    } catch { setSilent(true); }
  }
  function next() {
    if (selected === null) return;
    if (selected + 1 < items.length) reveal(selected + 1);
    else setSelected(null);
  }

  return <div className="achievement-gallery">
    <div className="achievement-list">{items.map((item, index) => <button key={item.title} className="achievement-tile" onClick={(event) => { trigger.current = event.currentTarget; reveal(index); }} aria-label={`Открыть достижение: ${item.title}`}><Badge item={item} index={index} /><span className="achievement-summary"><strong><Description text={item.title} /></strong><span><Description text={item.description} /></span><small>{unlocked.includes(index) ? 'ОТКРЫТО' : 'ОТКРЫТЬ +'}</small></span></button>)}</div>
    <dialog ref={dialog} className="achievement-dialog" aria-labelledby="reward-title" onCancel={() => setSelected(null)} onClick={next}>
      {selected !== null && <>
        <button className="reward-close" aria-label="Закрыть достижения" onClick={(event) => { event.stopPropagation(); setSelected(null); }}>×</button>
        <div className="reward-scene" key={selected}>
          <p className="reward-kicker">ДОСТИЖЕНИЕ ПОЛУЧЕНО</p>
          <div className="reward-art" onClick={(event) => event.stopPropagation()}><div className="reward-rays" aria-hidden="true" /><div className="reward-floating"><Badge item={items[selected]} index={selected} /></div><div className="reward-particles" aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <i key={i} style={{ rotate: `${i * 30}deg`, animationDelay: `${i % 3 * .1}s` }} />)}</div></div>
          <div className="reward-caption" onClick={(event) => event.stopPropagation()}><h2 id="reward-title"><Description text={items[selected].title} /></h2><p><Description text={items[selected].description} /></p></div>
          <p className="reward-hint">{selected + 1 < items.length ? 'Нажми на фон — следующее достижение' : 'Все достижения открыты. Нажми на фон.'}</p>
          <button className="reward-next" onClick={(event) => { event.stopPropagation(); next(); }}>{selected + 1 < items.length ? 'Следующее →' : 'Готово ✓'}</button>
          {silent && <p className="reward-hint">Звук недоступен в этом браузере.</p>}
        </div>
      </>}
    </dialog>
  </div>;
}
