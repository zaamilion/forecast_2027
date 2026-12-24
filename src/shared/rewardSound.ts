import rewardSoundUrl from './rewardSound_1.mp3';

export function createRewardAudio(): HTMLAudioElement {
  const audio = new Audio(rewardSoundUrl);
  audio.preload = 'auto';
  ['playing', 'pause', 'ended', 'volumechange'].forEach((event) => {
    audio.addEventListener(event, () => window.dispatchEvent(new CustomEvent('forecast-media', { detail: audio })));
  });
  return audio;
}

export function playRewardSound(audio: HTMLAudioElement): Promise<void> {
  audio.pause();
  audio.currentTime = 0;
  return audio.play();
}
