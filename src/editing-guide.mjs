import { createCanvas, loadImage } from '@napi-rs/canvas';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spiritDays } from './spirit-scenes.mjs';
import { audioRow, audioSources } from './audio-guide.mjs';
import { sceneNote, scores } from './scene-notes.mjs';

const web = process.argv.includes('--public');
const viewer = web ? '../' : '3D.html';
const videoFolder = web ? 'https://jejelabs.com/dreamclass/notes/listen' : 'camp-audio/listen';
const csvHeader = [
  '번호',
  '구분',
  '장면',
  '동작',
  '자막 후보',
  '편집 코멘트',
  '소리',
  '누끼 영상',
  '효과음',
  '내 메모',
];
const csvRows = [csvHeader];
const escapeHtml = (value) =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const quoteCsv = (value) => '"' + value.replaceAll('"', '""') + '"';

async function thumbnail(id, frame) {
  const filename = String(frame).padStart(4, '0') + '.png';
  const image = await loadImage('.cache/spirit-video/' + id + '/' + filename);
  const canvas = createCanvas(480, 408);
  const pen = canvas.getContext('2d');
  pen.fillStyle = '#192741';
  pen.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / image.width, canvas.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  pen.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  return canvas.toDataURL('image/jpeg', 0.91);
}

function fileLink(folder, path, label) {
  return (
    '<a href="' +
    folder +
    '/' +
    path +
    '" download><b>' +
    label +
    '</b> ' +
    path.split('/').pop() +
    '</a>'
  );
}

function trackRow([name, title, beat, text], index) {
  const src = 'camp-audio/bgm/' + name;
  const controls = web
    ? ''
    : `<audio controls preload="none" aria-label="${title} 듣기" src="${src}.mp3"></audio>
    ${fileLink('camp-audio/bgm', name + '.wav', 'WAV')}`;
  return `<article class="score"><small>${index + 1}일차 · ${beat} BPM</small>
    <h3>${title}</h3><p>${text}</p>${controls}</article>`;
}

async function card(day, [id, title, description]) {
  const note = sceneNote(id);
  const number = String(csvRows.length).padStart(2, '0');
  const image = await thumbnail(id, note.frame);
  csvRows.push([
    number,
    day.label,
    title,
    description,
    note.line,
    note.edit,
    note.sound,
    [note.movie, note.cleanMovie]
      .filter(Boolean)
      .map((file) => 'spirit-video/' + file)
      .join(' | '),
    note.effect ? 'camp-audio/' + note.effect : '',
    '',
  ]);
  const audio =
    fileLink('camp-audio', note.effect, '효과음 WAV') +
    fileLink('camp-audio/mix', id + '.wav', '음악과 효과음 WAV');
  const clean = note.cleanMovie ? fileLink('spirit-video', note.cleanMovie, note.cleanLabel) : '';
  const media = web ? '' : fileLink('spirit-video', note.movie, 'MOV') + clean + audio;
  const openScene = `<a class="play" href="${viewer}#spirits/${id}">3D로 크게 보기 →</a>`;
  return `<article class="scene" id="${id}">
    <div class="still">
      <div class="preview">
        <img alt="${escapeHtml(description)}" src="${image}" width="480" height="408">
        <video autoplay muted loop playsinline preload="none" data-src="${videoFolder}/${id}.mp4"
          aria-label="${escapeHtml(title)} · 5초 반복 · 기본 무음"></video>
      </div>
      <span>${number}</span>
      <button type="button" class="loop-toggle" hidden></button>
    </div>
    <div class="copy"><h3>${escapeHtml(title)}</h3>
    <blockquote><b>자막 후보</b> “${escapeHtml(note.line)}”</blockquote>
    <p>${escapeHtml(note.edit)}</p><p class="sound"><b>소리</b> ${escapeHtml(note.sound)}</p>
    ${audioRow(id, title)}
    <div class="files">${openScene}${media}</div>
    </div></article>`;
}

async function section(day) {
  const cards = [];
  for (const scene of day.scenes) cards.push(await card(day, scene));
  return `<section id="${day.id}">
    <h2>${day.label} <span>${day.title || (day.id === 'solo' ? '두 캐릭터의 등장' : '모둠 대화부터 작별까지')}</span></h2>
    <div class="grid">${cards.join('\n')}</div></section>`;
}

const sections = [];
for (const day of spiritDays) sections.push(await section(day));
const nav = spiritDays.map((day) => `<a href="#${day.id}">${day.label}</a>`).join('');
const style =
  (await readFile('src/editing-guide.css', 'utf8')) +
  (await readFile('src/audio-controls.css', 'utf8'));
const playback =
  (await readFile('src/audio-controls.js', 'utf8')) +
  (await readFile('src/notes-loops.js', 'utf8'));
const intro = web
  ? `<p>기본 영혼 · 1~4일차 · 단체　/　총 ${csvRows.length - 1}개 장면 · 5초 반복 · 기본 무음</p>
     <div class="tools"><a href="../#spirits">영혼 장면 보기</a><a href="../">3D 뷰어</a><a href="../#gallery">사진 모음</a></div>`
  : `<p>투명 영상 ${csvRows.length - 1}개 장면 · 각 5초 · 30 fps · ProRes 4444</p>
<div class="tools"><a href="camp-audio/sound-preview.mp4">▶　${csvRows.length - 1}개 장면 소리 모아보기</a>
<a href="camp-audio/dreamclass-youtube.zip" download>유튜브 편집용 음원 ZIP</a>
<a href="camp-audio/음원출처.csv" download>음원 출처표</a>
<a href="camp-audio/유튜브-설명란.txt" download>설명란 문구</a>
<a href="camp-audio/preview.mp4">기존 60초 미리보기</a>
<a href="camp-audio/meals-preview.mp4">점심·저녁 미리보기</a>
<a href="3D.html#spirits">3D 장면 보기</a><a href="장면목록.csv" download>편집표 CSV 저장</a></div>`;
const timing = web
  ? '<p><b>재생</b> 각 장면은 화면에 보이면 자동으로 반복 재생됩니다. 오른쪽 아래 버튼으로 원하는 순간에 멈출 수 있습니다.</p>'
  : '<p><b>시점</b> 코멘트의 시간은 각 MOV의 첫 프레임부터 셉니다. 음악과 효과음이 함께 든 WAV 또는 효과음만 든 WAV 중 하나를 골라 MOV와 나란히 시작해 주세요.</p>';
const extras = web
  ? ''
  : `<p class="tip">어깨를 두드리는 소리만 필요하면 ${fileLink('camp-audio/sfx', 'shoulder-taps.wav', 'WAV')}를 선택하세요. 꾸벅꾸벅 장면의 효과음 파일에도 같은 소리가 들어 있습니다.</p>`;
const footer = web
  ? '<footer><a href="../">몽몽이와 해몽이 · 3D 뷰어로 돌아가기</a></footer>'
  : '<footer>파일을 이동할 때는 편집 노트와 spirit-video, camp-audio 폴더를 함께 옮겨 주세요.</footer>';
const page = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>드림클래스 겨울캠프 · 장면별 편집 노트</title><style>${style}</style></head>
<body><header><small>DREAM CLASS　/　겨울캠프</small>
<h1>몽몽이와 해몽이의 편집 노트</h1>
${intro}</header>
<nav>${nav}<a href="#scores">음악</a></nav>
<main><div class="tip"><p><b>합성</b> 남색은 미리보기 배경입니다. 자막 후보는 캐릭터의 대사 예시이며 영상에 들어 있지 않습니다.</p>
${timing}<p><b>소리 듣기</b> 원하는 카드에서 누르면 음악과 효과음이 처음부터 5초간 재생되고 다시 무음으로 돌아갑니다.</p></div>
${sections.join('\n')}
<section id="scores"><h2>일차별 음악 <span>${web ? '장면별 음악 사용 팁' : '미리 듣기와 편집용 WAV'}</span></h2>
<div class="scores">${scores.map(trackRow).join('\n')}</div>
${audioSources}
${extras}</section>
</main>${footer}<script>${playback}</script></body></html>`;
if (web) {
  await mkdir('notes', { recursive: true });
  await writeFile('notes/index.html', page);
} else {
  await writeFile('편집노트.html', page);
  await writeFile(
    '장면목록.csv',
    '\uFEFF' + csvRows.map((row) => row.map(quoteCsv).join(',')).join('\r\n') + '\r\n',
  );
}
