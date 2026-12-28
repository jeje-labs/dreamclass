function sceneAudio(pausedByUser, syncPlayback) {
  let current = null;

  function setAudible(video, audible) {
    current = audible ? video : null;
    video.loop = !audible;
    video.muted = !audible;
    const button = video.closest('.scene').querySelector('.listen');
    button.setAttribute('aria-pressed', String(audible));
    button.textContent = audible ? '소리 끄기' : '소리 듣기 · 5초';
  }

  function silence(video) {
    if (current === video) setAudible(video, false);
  }

  function listen(video) {
    if (current === video) return silence(video);
    if (current) silence(current);
    for (const audio of document.querySelectorAll('audio')) audio.pause();
    pausedByUser.delete(video);
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.currentTime = 0;
    setAudible(video, true);
    video.play().catch(() => silence(video));
  }

  for (const audio of document.querySelectorAll('audio')) {
    audio.addEventListener('play', () => {
      if (current) silence(current);
    });
  }

  for (const button of document.querySelectorAll('.scene .listen')) {
    const video = button.closest('.scene').querySelector('video');
    button.onclick = () => listen(video);
    video.addEventListener('ended', () => {
      silence(video);
      syncPlayback(video);
    });
    video.addEventListener('pause', () => {
      if (!video.ended) silence(video);
    });
    video.addEventListener('error', () => {
      silence(video);
      button.disabled = true;
      button.textContent = '소리를 불러오지 못했습니다';
    });
  }
  return { silence };
}
