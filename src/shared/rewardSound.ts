import rewardSoundUrl from './rewardSound_1.mp3';

export function createRewardAudio(): HTMLAudioElement {
  const audio = new Audio(rewardSoundUrl);
  audio.preload = 'auto';
  return audio;
}

export function playRewardSound(audio: HTMLAudioElement): Promise<void> {
  audio.pause();
  audio.currentTime = 0;
  return audio.play();
}
