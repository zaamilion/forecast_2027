import vladAudio from '../shared/vlad/track.mp3';
import vladCover from '../shared/vlad/track.jpg';
import milanaAudio from '../shared/milana/track.mp3';
import milanaCover from '../shared/milana/track.jpg';
import tanyaAudio from '../shared/tanya/track.mp3';
import tanyaCover from '../shared/tanya/track.png';
import tamoAudio from '../shared/tamo/track.mp3';
import tamoCover from '../shared/tamo/track.png';

export const personalTracks: Record<string, { audio: string; cover: string; title: string; artist: string }> = {
  vlad: { audio: vladAudio, cover: vladCover, title: 'Её глаза', artist: 'Би-2' },
  milana: { audio: milanaAudio, cover: milanaCover, title: 'Горы по колено', artist: 'Макс Корж' },
  tanya: { audio: tanyaAudio, cover: tanyaCover, title: 'Силуэт', artist: 'Ваня Дмитриенко' },
  tamo: { audio: tamoAudio, cover: tamoCover, title: 'Твои глаза', artist: 'LOBODA' },
};
