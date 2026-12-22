import { useRef, useState } from 'react';

export function PhotoGallery({ photos }: { photos: string[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(0);

  return <>
    <div className="photo-grid">{photos.map((photo, index) => <button className="capsule-photo" key={photo} aria-label={`Открыть фотографию ${index + 1}`} onClick={() => { setSelected(index); dialog.current?.showModal(); }}><img src={photo} alt={`Школьное воспоминание ${index + 1}`} loading="lazy" decoding="async" /><span>{String(index + 1).padStart(2, '0')}</span></button>)}</div>
    <dialog className="photo-dialog" ref={dialog} aria-label="Просмотр фотографий" onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button className="photo-close" aria-label="Закрыть фотографию" onClick={() => dialog.current?.close()}>×</button>
      <img src={photos[selected]} alt={`Школьное воспоминание ${selected + 1}`} />
      <div className="photo-controls"><button onClick={() => setSelected((value) => (value + photos.length - 1) % photos.length)} aria-label="Предыдущее фото">←</button><span>{selected + 1} / {photos.length}</span><button onClick={() => setSelected((value) => (value + 1) % photos.length)} aria-label="Следующее фото">→</button></div>
    </dialog>
  </>;
}
