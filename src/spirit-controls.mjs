import { createSpiritScene, getSpiritScene, spiritDays } from './spirit-scenes.mjs';
import { followPreview, showNotes } from './notes-panel.mjs';

const page = document.getElementById('spirits');
const notes = document.getElementById('scene-notes');
followPreview(document.querySelector('#videos video'), document.getElementById('clip-notes'));

const canvas = document.getElementById('spirit-canvas');
const dayNav = document.getElementById('spirit-days');
const sceneNav = document.getElementById('spirit-scenes');
const title = document.getElementById('spirit-title');
const description = document.getElementById('spirit-description');
const badge = document.getElementById('spirit-badge');
const state = { day: 'solo', scene: 'mongmong-sparkles', start: 0 };
let spiritView;

function renderScenes(dayId) {
  const day = spiritDays.find((item) => item.id === dayId);
  state.day = dayId;
  dayNav.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.day === dayId));
  });
  sceneNav.replaceChildren(
    ...day.scenes.map(([id, sceneTitle]) => {
      const button = document.createElement('button');
      button.dataset.scene = id;
      button.textContent = sceneTitle;
      button.setAttribute('aria-pressed', String(id === state.scene));
      button.onclick = () => selectScene(id);
      return button;
    }),
  );
}

function selectScene(id) {
  const info = getSpiritScene(id);
  if (!info) return;
  state.scene = id;
  if (!page.hidden && location.protocol !== 'file:') {
    history.replaceState(null, '', '#spirits/' + id);
  }
  state.start = performance.now();
  spiritView?.setScene(id);
  title.textContent = info.title;
  description.textContent = info.description;
  showNotes(notes, id);
  badge.textContent = info.day;
  sceneNav.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.scene === id));
  });
}

for (const day of spiritDays) {
  const button = document.createElement('button');
  button.dataset.day = day.id;
  button.textContent = day.label;
  button.setAttribute('aria-pressed', String(day.id === state.day));
  button.onclick = () => {
    renderScenes(day.id);
    selectScene(day.scenes[0][0]);
  };
  dayNav.append(button);
}
renderScenes(state.day);
selectScene(state.scene);

const status = document.getElementById('spirit-status');
let loading = false;
let frame;

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height || !spiritView) return;
  const ratio = Math.min(window.devicePixelRatio, 1440 / Math.max(width, height));
  spiritView.resize(Math.round(width * ratio), Math.round(height * ratio));
}

function tick(now) {
  if (page.hidden || document.hidden) return;
  spiritView.renderAt(Math.max(0, now - state.start) / 1000);
  frame = requestAnimationFrame(tick);
}

async function showPreview() {
  cancelAnimationFrame(frame);
  if (page.hidden || document.hidden || loading) return;
  if (!spiritView) {
    loading = true;
    try {
      spiritView = await createSpiritScene(canvas, state.scene);
      new ResizeObserver(resize).observe(canvas.parentElement);
      status.hidden = true;
    } catch (error) {
      status.textContent = '영혼 장면을 불러오지 못했습니다.';
      console.error(error);
      return;
    } finally {
      loading = false;
    }
  }
  resize();
  selectScene(state.scene);
  frame = requestAnimationFrame(tick);
}

new MutationObserver(showPreview).observe(page, { attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', showPreview);
function openLinkedScene() {
  const [tab, scene] = location.hash.split('/');
  if (tab !== '#spirits') return;
  const day = spiritDays.find(({ scenes }) => scenes.some(([id]) => id === scene));
  if (day) {
    renderScenes(day.id);
    selectScene(scene);
  }
  document.querySelector('[data-view="spirits"]').click();
}
window.addEventListener('hashchange', openLinkedScene);
openLinkedScene();
