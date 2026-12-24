import { useEffect, useRef, useState } from 'react';
import rewardSoundUrl from '../shared/rewardSound_1.mp3';
import '../styles/guess-shapovalov.css';


type Card = { id: string; image: string; fake: boolean };
const originalImages = import.meta.glob('../shared/tanya/shapovalov_original/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const fakeImages = import.meta.glob('../shared/tanya/shapovalov_fake/*', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const originals = Object.entries(originalImages).map(([id, image]) => ({ id, image, fake: false }));
const fakes = Object.entries(fakeImages).map(([id, image]) => ({ id, image, fake: true }));

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function createGame(): Card[][] {
  const real = shuffle(originals);
  const fake = shuffle(fakes);
  return Array.from({ length: fake.length }, (_, index) => shuffle([fake[index], real[(index * 3) % originals.length], real[(index * 3 + 1) % originals.length], real[(index * 3 + 2) % originals.length]]));
}

export function GuessShapovalov() {
  const feedbackAudio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const audio = feedbackAudio.current;
    return () => audio?.pause();
  }, []);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [game, setGame] = useState(createGame);
  const rounds = game.length;
  const correct = game[round].findIndex((card) => card.fake);

  function choose(index: number) {
    if (selected !== null || finished) return;
    setSelected(index);
    if (index === correct) setScore((value) => value + 1);
    const audio = feedbackAudio.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = .45;
      audio.preservesPitch = false;
      audio.playbackRate = index === correct ? 1.3 : .65;
      void audio.play().catch(() => {});
    }
  }

  function next() {
    if (round + 1 >= rounds) setFinished(true);
    else { setRound((value) => value + 1); setSelected(null); }
  }

  function restart() { setGame(createGame()); setRound(0); setScore(0); setSelected(null); setFinished(false); }

  return <div className="guess-shapovalov">
    <audio ref={feedbackAudio} src={rewardSoundUrl} preload="auto" />
    <div className="guess-score"><span>РАУНД {Math.min(round + 1, rounds)} / {rounds}</span><span>СЧЁТ {score}</span></div>
    {finished ? <div className="guess-result"><p className="guess-kicker">КВИЗ ЗАВЕРШЁН</p><h3>{score} / {rounds}</h3><p>{score === rounds ? 'Идеально. Весь нейрослоп найден.' : 'Нейрослоп умеет маскироваться. Попробуй ещё раз.'}</p><button className="guess-action" onClick={restart}>Сыграть ещё раз</button></div> : <>
      <p className="guess-question">Угадай, где<br /><em>нейрослоп?</em></p>
      <div className="guess-grid">{game[round].map((card, index) => <button key={card.id} disabled={selected !== null} className={`guess-card ${selected !== null && index === correct ? 'is-correct' : ''} ${selected === index && index !== correct ? 'is-wrong' : ''}`} onClick={() => choose(index)} aria-label={`Фотография ${index + 1}`}><img src={card.image} alt={`Кандидат ${index + 1}`} />{selected !== null && index === correct && <b>НЕЙРОСЛОП</b>}</button>)}</div>
      {selected !== null && <div className="guess-feedback" role="status"><strong>{selected === correct ? 'Нейрослоп найден!' : 'Не угадал.'}</strong><span>Нейрослоп был в карточке {correct + 1}.</span><button className="guess-action" onClick={next}>{round + 1 === rounds ? 'Результат' : 'Следующий раунд →'}</button></div>}
    </>}
  </div>;
}
