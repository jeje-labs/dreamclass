(() => {
  const get = (id) => document.getElementById(id);
  const files = JSON.parse(get('files').textContent);
  get('files').remove();
  const asset = (path) => files[path] || path;
  const photos = [];
  const dialog = document.querySelector('dialog');
  const video = document.querySelector('video');
  const collections = ['전체', '함께', '몽몽이', '해몽이', '영혼'];
  const examples = [
    ['studio.png', '스튜디오 전신'],
    ['pair.png', '두 캐릭터의 키 차이'],
    ['angles.png', '각도별 모습'],
    ['blink.jpg', '눈 깜빡임'],
    ['talk.jpg', '대화와 손짓'],
    ['wave.jpg', '손 흔들기'],
    ['hands.png', '네 손가락 인사'],
    ['neck.png', '해몽이 목 수정 전후'],
    ['spirits.png', '두 캐릭터의 영혼'],
    ['spirit-motion.png', '영혼 · 기본과 반짝이'],
    ['spirit-days.png', '일차별 영혼 장면'],
  ];
  const poses = {
    front: '정면',
    turn: '사선',
    side: '옆면',
    back: '뒷면',
    joy: '인사',
    strap: '가방끈 잡기',
    worry: '긴장',
    sleep: '잠든 모습',
    spirit: '영혼',
    sparkles: '영혼과 반짝이',
  };
  const clips = [
    ['camp-preview.mp4', '캠프 · 음악과 효과음'],
    ['camp-meals-preview.mp4', '함께 먹는 점심과 저녁'],
    ['camp-team-preview.mp4', '드림팀 · 손잡고 둥글게'],
    ['camp-pharmacy-preview.mp4', '전공 박람회 · 약사 가운과 어깨 인사'],
    ['camp-whisper-preview.mp4', '첫 인터뷰 · 양방향 귓속말'],
    ['motion.mp4', '대화와 인사'],
    ['idle.mp4', '대기'],
    ['wave.mp4', '손 흔들기'],
    ['walk.mp4', '제자리 걷기'],
    ['comparison.mp4', '수정 전후'],
  ].filter(([name]) => files[name]);
  let visible = [];
  let current = 0;

  function addPhoto(file, title, tags, style = '') {
    photos.push({ file, title, tags, style, path: 'docs/examples/' + file });
  }

  function collectPhotos() {
    for (const [file, title] of examples) {
      const tags = file === 'neck.png' ? ['해몽이'] : ['함께'];
      if (file.startsWith('spirit')) tags.push('영혼');
      addPhoto(file, title, tags);
    }
    for (const [role, name] of [
      ['mongmong', '몽몽이'],
      ['haemong', '해몽이'],
    ]) {
      for (const [pose, title] of Object.entries(poses)) {
        if (role === 'haemong' && ['strap', 'worry'].includes(pose)) continue;
        const spirit = ['spirit', 'sparkles'].includes(pose);
        addPhoto(
          role + '-' + pose + '.png',
          name + ' · ' + title,
          spirit ? [name, '영혼'] : [name],
          spirit ? 'spirit' : 'cutout',
        );
      }
    }
  }

  function showPhoto(index) {
    current = (index + visible.length) % visible.length;
    const item = visible[current];
    get('caption').textContent = item.title;
    get('lightbox').className = item.style;
    get('large').src = asset(item.path);
    get('large').alt = item.title;
    get('download').href = asset(item.path);
    get('download').download = item.file;
    get('count').textContent = current + 1 + ' / ' + visible.length;
    if (!dialog.open) dialog.showModal();
  }

  function thumbnail(item, index) {
    const button = document.createElement('button');
    button.className = 'photo';
    const image = new Image();
    image.loading = 'lazy';
    image.alt = '';
    image.className = item.style;
    image.src = asset(item.path);
    const title = document.createElement('span');
    title.textContent = item.title;
    button.append(image, title);
    button.onclick = () => showPhoto(index);
    return button;
  }

  function filterPhotos(tag) {
    visible = tag === '전체' ? photos : photos.filter((item) => item.tags.includes(tag));
    get('photos').replaceChildren(...visible.map(thumbnail));
  }

  function selectClip(name) {
    video.pause();
    video.muted = !name.startsWith('camp-');
    video.dataset.clip = name;
    video.src = asset(name);
    video.preload = 'metadata';
    video.load();
  }

  function setActive(nav, selected) {
    for (const button of nav.querySelectorAll('button'))
      button.setAttribute('aria-pressed', String(button === selected));
  }

  function menu(id, entries, select) {
    const nav = get(id);
    for (const [value, label] of entries) {
      const button = document.createElement('button');
      button.textContent = label;
      button.onclick = () => {
        setActive(nav, button);
        select(value);
      };
      nav.append(button);
    }
  }

  function switchPage(button) {
    const view = button.dataset.view;
    video.pause();
    setActive(get('pages'), button);
    for (const page of document.querySelectorAll('main > [id]')) page.hidden = page.id !== view;
    if (view === 'gallery' && !visible.length) get('filters').firstElementChild.click();
    if (view === 'videos' && !video.hasAttribute('src')) get('clips').firstElementChild.click();
  }

  collectPhotos();
  menu(
    'filters',
    collections.map((label) => [label, label]),
    filterPhotos,
  );
  menu('clips', clips, selectClip);
  document.querySelector('[data-view="videos"]').hidden = !clips.length;
  for (const button of document.querySelectorAll('#pages [data-view]')) {
    button.onclick = () => {
      switchPage(button);
      if (location.protocol === 'file:') return;
      const view = button.dataset.view;
      const scene = document.querySelector('#spirit-scenes [aria-pressed="true"]')?.dataset.scene;
      const path = view === 'spirits' && scene ? 'spirits/' + scene : view;
      history.replaceState(null, '', '#' + path);
    };
  }
  if (location.hash === '#gallery') document.querySelector('[data-view="gallery"]').click();
  get('close').onclick = () => dialog.close();
  get('prev').onclick = () => showPhoto(current - 1);
  get('next').onclick = () => showPhoto(current + 1);
  dialog.onkeydown = (event) => {
    if (event.key === 'ArrowLeft') showPhoto(current - 1);
    if (event.key === 'ArrowRight') showPhoto(current + 1);
  };
})();
