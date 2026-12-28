(() => {
  const visible = new Set();
  const pausedByUser = new Set();

  const audio = sceneAudio(pausedByUser, syncPlayback);

  function showControl(video) {
    const button = video.closest('.still').querySelector('button');
    const title = video.closest('.scene').querySelector('h3').textContent;
    const action = video.paused ? '재생' : '일시정지';
    button.dataset.playing = String(!video.paused);
    button.title = action;
    button.setAttribute('aria-label', title + ' ' + action);
    button.hidden = false;
  }

  function syncPlayback(video) {
    if (document.hidden || !visible.has(video) || pausedByUser.has(video)) {
      video.autoplay = false;
      audio.silence(video);
      video.pause();
      return;
    }
    // Defer the request itself until this scene is on screen.
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    video.autoplay = true;
    video.play().catch(() => {
      if (!video.error) showControl(video);
    });
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target);
      else visible.delete(target);
      syncPlayback(target);
    }
  });

  for (const video of document.querySelectorAll('.preview video')) {
    const frame = video.closest('.still');
    const button = frame.querySelector('button');
    video.poster = frame.querySelector('img').src;
    button.onclick = () => {
      if (video.paused) pausedByUser.delete(video);
      else pausedByUser.add(video);
      syncPlayback(video);
    };
    video.addEventListener('playing', () => {
      frame.classList.add('ready');
      showControl(video);
    });
    video.addEventListener('pause', () => {
      if (!video.error) showControl(video);
    });
    video.addEventListener('error', () => {
      video.hidden = true;
      frame.classList.remove('ready');
      button.hidden = true;
    });
    observer.observe(video);
  }

  document.addEventListener('visibilitychange', () => visible.forEach(syncPlayback));
  window.addEventListener('pageshow', () => visible.forEach(syncPlayback));
})();
