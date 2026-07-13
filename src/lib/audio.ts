export const playRingtone = () => {
  const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2870/2870-preview.mp3');
  audio.loop = true;
  audio.play().catch(() => {});
  return audio;
};
