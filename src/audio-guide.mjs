import { readFile } from 'node:fs/promises';

const source = 'https://github.com/jeje-labs/dreamclass/blob/main/src/';
const license =
  'https://raw.githubusercontent.com/rowink/CC0-Sounds-Web/d1ec58d4340219a8c0f6b1e3b10a6738ff57478f/public/sounds/kenney_rpgaudio/License.txt';
const cc0 = 'https://creativecommons.org/publicdomain/zero/1.0/deed.ko';
const plan = JSON.parse(await readFile('camp-audio/preview-sources.json', 'utf8'));

export function audioRow(id, title) {
  const { track, offset, samples } = plan[id];
  const external = samples.length
    ? ` + <a href="${license}">Kenney · RPG Audio</a> (<a href="${cc0}">CC0</a>)<br>${samples.join(', ')}`
    : '';
  return `<div class="audio-row">
      <button class="listen" type="button" aria-pressed="false" aria-label="${title} 소리 미리 듣기">소리 듣기 · 5초</button>
      <details><summary>음원 출처</summary>
      <p>배경음악 · ${track} (${offset}~${offset + 5}초) · 프로젝트 자체 제작</p>
      <p>효과음 · 프로젝트 자체 합성${external}</p></details>
    </div>`;
}

export const audioSources = `<article id="audio-sources" class="audio-source">
  <h3>음원 출처와 유튜브 사용 안내</h3>
  <p>배경음악 4곡은 이 프로젝트에서 AI의 도움을 받아 작곡하고 코드로 합성했습니다.
  <a href="${source}camp_audio.py">배경음악 제작 코드</a> · <a href="${source}camp_foley.py">효과음 제작 코드</a> · <a href="${source}camp_cues.py">추가 효과음 제작 코드</a></p>
  <p>6개 장면에는 Kenney Vleugels의 <a href="${license}">RPG Audio</a>에서 가져온 옷깃, 책, 발걸음 소리도 사용했습니다.
  <a href="${cc0}">CC0 1.0</a>에 따라 상업적 이용과 편집이 가능하며 출처 표시는 선택입니다. 각 카드의 ‘음원 출처’에서 사용한 파일을 확인할 수 있습니다.</p>
  <p>현장에서 녹음된 다른 음악의 사용 권한은 별도로 확인해 주세요. 게시 전 <a href="https://support.google.com/youtube/answer/57407?hl=ko">YouTube Studio의 저작권 검토</a>와
  <a href="https://support.google.com/youtube/answer/14328491?hl=ko">AI 콘텐츠 공개 기준</a>을 확인해 주세요.</p>
</article>`;
