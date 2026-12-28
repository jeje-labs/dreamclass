import { sceneNote } from './scene-notes.mjs';
import { clipSeconds, getSpiritScene } from './spirit-scenes.mjs';

const previews = {
  'camp-preview.mp4': [
    'mongmong-sparkles',
    'day1-team',
    'day1-lunch',
    'day1-dinner',
    'day2-sleep',
    'day2-whisper',
    'day2-whisper-right',
    'day2-pharmacy-haemong',
    'day2-pharmacy-mongmong',
    'group-talk',
    'group-dance',
    'group-bye',
  ],
  'camp-meals-preview.mp4': ['day1-lunch', 'day1-dinner'],
  'camp-team-preview.mp4': ['day1-team'],
  'camp-pharmacy-preview.mp4': ['day2-pharmacy-haemong', 'day2-pharmacy-mongmong'],
  'camp-whisper-preview.mp4': ['day2-whisper', 'day2-whisper-right'],
};

const motionNotes = {
  'motion.mp4':
    '두 캐릭터가 대화를 주고받고 함께 인사합니다. 말하는 쪽과 듣는 쪽의 시선 변화를 확인해 주세요.',
  'idle.mp4':
    '호흡과 눈 깜빡임이 보이는 대기 동작입니다. 인터뷰 답변을 듣는 동안의 표정을 참고하세요.',
  'wave.mp4':
    '손을 들어 인사하는 동작입니다. 환영식과 마지막 인사에서 손을 드는 시점을 비교해 보세요.',
  'walk.mp4':
    '제자리에서 걷는 동작입니다. 무릎이 굽혀질 때 발이 바닥에서 떨어지는 순서를 확인해 주세요.',
  'comparison.mp4': '수정 전후의 팔과 머리 움직임을 비교해 보세요.',
};

function row(label, value) {
  const line = document.createElement('p');
  const tag = document.createElement('strong');
  tag.textContent = label;
  line.append(tag, document.createTextNode(value));
  return line;
}

export function showNotes(panel, id) {
  const note = sceneNote(id);
  const files = [note.movie, note.cleanMovie, note.effect].filter(Boolean);
  panel.replaceChildren(
    row('자막 후보', '“' + note.line + '”'),
    row('편집 코멘트', note.edit),
    row('소리', note.sound),
    row('편집 파일', files.join('  ·  ')),
  );
}

export function followPreview(video, panel) {
  let previous;
  function refresh() {
    const name = video.dataset.clip;
    if (!name) return;
    const scenes = previews[name];
    const index =
      scenes && Math.min(scenes.length - 1, Math.floor(video.currentTime / clipSeconds));
    const id = scenes?.[index];
    const key = name + '/' + id;
    if (previous === key) return;
    previous = key;
    if (!id) {
      panel.replaceChildren(row('동작 참고', motionNotes[name]));
      return;
    }
    const start = index * clipSeconds;
    showNotes(panel, id);
    panel.prepend(row(start + '–' + (start + clipSeconds) + '초', getSpiritScene(id).title));
  }
  for (const event of ['loadedmetadata', 'timeupdate', 'seeked'])
    video.addEventListener(event, refresh);
  refresh();
}
