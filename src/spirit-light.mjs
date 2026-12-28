// Composite the visible silhouette once, keeping the rig and occluded surfaces opaque.
function fillMask(mask, color) {
  mask.globalCompositeOperation = 'source-in';
  mask.fillStyle = color;
  mask.fillRect(0, 0, mask.canvas.width, mask.canvas.height);
}

function glow(pen, mask, radius, opacity) {
  pen.save();
  pen.filter = 'blur(' + radius + 'px)';
  pen.globalAlpha = opacity;
  pen.drawImage(mask, 0, 0);
  pen.restore();
}

export function illuminate(pen, image, mask, role) {
  const { width, height } = image;
  const scale = Math.min(width, height) / 1280;
  mask.globalCompositeOperation = 'copy';
  mask.drawImage(image, 0, 0);
  let tint = role === 'haemong' ? '#81e3ff' : '#ffc55a';
  if (role === 'group') tint = '#ffeabf';
  if (role === 'both') {
    tint = mask.createLinearGradient(width * 0.44, 0, width * 0.56, 0);
    tint.addColorStop(0, '#ffc55a');
    tint.addColorStop(1, '#81e3ff');
  }
  fillMask(mask, tint);
  pen.save();
  pen.clearRect(0, 0, width, height);
  glow(pen, mask.canvas, 35 * scale, 0.54);
  fillMask(mask, '#fffadf');
  glow(pen, mask.canvas, 9 * scale, 0.82);
  pen.globalCompositeOperation = 'destination-out';
  pen.drawImage(image, 0, 0);
  pen.globalCompositeOperation = 'source-over';
  pen.filter = 'blur(' + scale * 1.1 + 'px)';
  pen.globalAlpha = 0.77;
  pen.drawImage(image, 0, 0);
  pen.globalAlpha = 0.24;
  pen.drawImage(mask.canvas, 0, 0);
  pen.restore();
}

export function sparkle(pen, x, y, radius) {
  pen.save();
  pen.translate(x, y);
  pen.scale(radius, radius * 1.22);
  pen.beginPath();
  pen.moveTo(0, -1);
  pen.bezierCurveTo(0.1, -0.26, 0.22, -0.095, 1, 0);
  pen.bezierCurveTo(0.22, 0.095, 0.1, 0.26, 0, 1);
  pen.bezierCurveTo(-0.1, 0.26, -0.22, 0.095, -1, 0);
  pen.bezierCurveTo(-0.22, -0.095, -0.1, -0.26, 0, -1);
  pen.fill();
  pen.restore();
}

const stars = [
  [291, 297, 22],
  [206, 484, 13],
  [279, 825, 27],
  [410, 993, 14],
  [965, 840, 12],
  [1013, 358, 28],
  [1060, 545, 11],
  [830, 1060, 24],
  [682, 1118, 9],
];

export function dust(pen, phase = 0, pair = false) {
  const { width, height } = pen.canvas;
  const size = Math.min(width, height);
  const scale = size / 1280;
  pen.save();
  pen.translate((width - size) / 2, (height - size) / 2);
  pen.scale(scale, scale);
  pen.fillStyle = '#fff8c4';
  pen.shadowColor = '#ffb138';
  pen.shadowBlur = 16 * scale;
  for (const [index, [x, y, radius]] of stars.entries()) {
    const pulse = 0.82 + 0.24 * Math.cos(phase * 2 + index * 2.4);
    const offset = pair ? (x < 640 ? -110 : 110) : 0;
    sparkle(pen, x + offset, y + 12 * Math.sin(phase + index), pulse * radius);
  }
  for (let index = 0; index < 62; index++) {
    const angle = index * 2.39996 + 0.035 * Math.sin(phase + index);
    const distance = 0.72 + 0.27 * Math.sin(index * 31);
    pen.globalAlpha = 0.76 + 0.24 * Math.cos(phase * 3 + index);
    pen.beginPath();
    pen.arc(
      640 + (pair ? 589 : 465) * distance * Math.cos(angle),
      640 + 549 * distance * Math.sin(angle) + 20 * Math.sin(phase + 4 * index),
      1.8 + (index % 5),
      0,
      Math.PI * 2,
    );
    pen.fill();
  }
  pen.restore();
}
