import { createSpiritScene, getSpiritScene, spiritDays } from './spirit-scenes.mjs';

const canvas = document.getElementById('spirit-canvas');
const dayNav = document.getElementById('spirit-days');
const sceneNav = document.getElementById('spirit-scenes');
const title = document.getElementById('spirit-title');
const description = document.getElementById('spirit-description');
const badge = document.getElementById('spirit-badge');
const state = { day: 'day1', scene: 'day1-registration' };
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
  spiritView?.setScene(id);
  title.textContent = info.title;
  description.textContent = info.description;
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
    const next = spiritDays.find((item) => item.id === day.id).scenes[0][0];
    selectScene(next);
  };
  dayNav.append(button);
}
renderScenes(state.day);
selectScene(state.scene);
createSpiritScene(canvas, state.scene)
  .then((view) => {
    spiritView = view;
    selectScene(state.scene);
  })
  .catch((error) => {
    document.getElementById('spirit-status').textContent = '영혼 장면을 불러오지 못했습니다.';
    console.error(error);
  });
