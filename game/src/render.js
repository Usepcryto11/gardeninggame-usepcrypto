// Render: every pixel of Sunpetal Acres, drawn on one canvas.
// The beds are the hero; the top bar holds coins and the day, the
// calendar strip shows the season, and the bottom belt holds the
// tools, the seed packets and the harvest basket.

import { CROPS, CROP_BY_ID, DAYS_PER_SEASON, PALETTE, PLOTS_PER_ROW, SEASONS, TOOLS, VIEW_H, VIEW_W } from './config.js';
import { growthStage, stageName } from './crops.js';
import { dayInSeason, seasonOf, weatherIcon, weatherName, forecastFrom } from './weather.js';

export function computeLayout() {
  const plots = [];
  const gx = 70, gy = 128, gw = 1140, gh = 492;
  const pw = (gw - 3 * 24) / 4, ph = (gh - 2 * 20) / 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 4; c++) {
      plots.push({ x: gx + c * (pw + 24), y: gy + r * (ph + 20), w: pw, h: ph, index: r * 4 + c });
    }
  }
  const tools = TOOLS.map((t, i) => ({ id: t.id, x: 16 + i * 96, y: 644, w: 88, h: 68 }));
  const seeds = CROPS.map((c, i) => ({ id: c.id, x: 420 + i * 66, y: 644, w: 60, h: 68 }));
  return {
    plots,
    tools,
    seeds,
    basket: { x: 900, y: 644, w: 190, h: 68 },
    sellBtn: { x: 1100, y: 644, w: 164, h: 32 },
    shopBtn: { x: 1100, y: 680, w: 164, h: 32 },
    endDayBtn: { x: 1050, y: 10, w: 120, h: 36 },
    muteBtn: { x: 1180, y: 10, w: 36, h: 36 },
    helpBtn: { x: 1222, y: 10, w: 36, h: 36 },
    hintBar: { x: 16, y: 724, w: 880, h: 60 },
    soundBtn: { x: 916, y: 724, w: 120, h: 60 },
    restartBtn: { x: 1044, y: 724, w: 110, h: 60 },
    startBtn: { x: 490, y: 580, w: 300, h: 64 },
    summaryBtn: { x: 490, y: 584, w: 300, h: 56 },
    resultsBtn: { x: 490, y: 600, w: 300, h: 56 },
    shopPanel: { x: 290, y: 150, w: 700, h: 500 },
    helpPanel: { x: 340, y: 170, w: 600, h: 460 },
    titlePanel: { x: 240, y: 150, w: 800, h: 500 },
    summaryPanel: { x: 340, y: 130, w: 600, h: 520 },
    resultsPanel: { x: 340, y: 130, w: 600, h: 540 },
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, crop, stage, cx, baseY, scale, t) {
  const s = scale;
  const sway = Math.sin(t / 500 + cx) * 2;
  if (stage === 0) {
    ctx.fillStyle = '#3a2a18';
    for (const [dx, dy] of [[-14, 0], [0, -4], [14, 2]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 4 + dy * s, 3.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const stemH = [0, 16, 30, 46, 58][stage] * s;
  const topY = baseY - stemH;
  ctx.strokeStyle = crop.plant;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - stemH * 0.6, cx + sway, topY);
  ctx.stroke();
  if (stage >= 1) {
    leaf(ctx, cx, baseY - 10 * s, 16 * s, -0.7, crop.plant);
    leaf(ctx, cx, baseY - 12 * s, 16 * s, 0.7, crop.plant);
  }
  if (stage >= 2) {
    leaf(ctx, cx, baseY - 24 * s, 20 * s, -0.9, crop.plant);
    leaf(ctx, cx, baseY - 26 * s, 20 * s, 0.9, crop.plant);
  }
  if (stage >= 3) {
    leaf(ctx, cx, baseY - 38 * s, 22 * s, -1.0, crop.plant);
    leaf(ctx, cx, baseY - 40 * s, 22 * s, 1.0, crop.plant);
    // Buds: the fruit colour showing through.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(cx + sway - 8 * s, topY + 4, 4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + sway + 9 * s, topY + 8, 4 * s, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 4) drawRipeCrop(ctx, crop, cx + sway, topY, baseY, s, t);
}

function drawRipeCrop(ctx, crop, cx, topY, baseY, s, t) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'radish') {
    ctx.beginPath(); ctx.arc(cx, baseY - 12 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - 4 * s, baseY - 16 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    leaf(ctx, cx, baseY - 24 * s, 22 * s, -0.6, crop.plant);
    leaf(ctx, cx, baseY - 24 * s, 22 * s, 0.6, crop.plant);
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(cx - 9 * s, baseY - 8 * s);
    ctx.lineTo(cx + 9 * s, baseY - 8 * s);
    ctx.lineTo(cx, baseY + 8 * s);
    ctx.closePath(); ctx.fill();
    leaf(ctx, cx, baseY - 10 * s, 20 * s, -0.8, crop.plant);
    leaf(ctx, cx, baseY - 12 * s, 20 * s, -0.2, crop.plant);
    leaf(ctx, cx, baseY - 10 * s, 20 * s, 0.5, crop.plant);
  } else if (crop.id === 'pumpkin') {
    ctx.beginPath(); ctx.ellipse(cx, baseY - 12 * s, 22 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d35400'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 12 * s, 12 * s, 16 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, baseY - 12 * s, 4 * s, 16 * s, 0, 0, Math.PI * 2); ctx.stroke();
  } else if (crop.id === 'sunpetal') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 13 * s, topY + Math.sin(a) * 13 * s, 8 * s, 5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#8a5a00';
    ctx.beginPath(); ctx.arc(cx, topY, 8 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'moonmelon') {
    ctx.save();
    ctx.shadowColor = '#b388ff'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(cx, baseY - 16 * s, 15 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#e9dcff';
    ctx.beginPath(); ctx.arc(cx - 5 * s, baseY - 21 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'frostkale') {
    for (let i = 0; i < 5; i++) {
      leaf(ctx, cx, baseY - 14 * s, 26 * s, -1.1 + i * 0.55, crop.fruit);
    }
  } else {
    // Tomato and friends: a cluster of round fruit.
    for (const [dx, dy, r] of [[-10, 2, 8], [8, -2, 8], [0, -10, 9]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, topY + dy * s + 12 * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#7bc043';
    ctx.beginPath(); ctx.arc(cx, topY + 2 * s + 12 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
  }
  // Ripe sparkle.
  const tw = 0.5 + 0.5 * Math.sin(t / 180 + cx);
  ctx.fillStyle = `rgba(255, 215, 0, ${0.5 + 0.5 * tw})`;
  for (const [dx, dy] of [[-26, -46], [24, -40], [0, -58]]) {
    ctx.save();
    ctx.translate(cx + dx * s, baseY + dy * s);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.5 * s, -2.5 * s, 5 * s, 5 * s);
    ctx.restore();
  }
}

function drawWeed(ctx, cx, y, s, t) {
  ctx.strokeStyle = '#7a8a5a';
  ctx.lineWidth = 3 * s;
  for (let i = -2; i <= 2; i++) {
    const sway = Math.sin(t / 400 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(cx + i * 8 * s, y);
    ctx.quadraticCurveTo(cx + i * 10 * s + sway, y - 18 * s, cx + i * 12 * s + sway, y - 30 * s);
    ctx.stroke();
  }
}

function drawPest(ctx, cx, y, s, t) {
  const bob = Math.sin(t / 200 + cx) * 2;
  ctx.fillStyle = '#2b2b2b';
  for (const [dx, dy] of [[-12, -8], [4, -14], [14, -4]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, y + dy * s + bob, 4.5 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(cx + dx * s - 4, y + dy * s + bob); ctx.lineTo(cx + dx * s - 8, y + dy * s + bob - 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + dx * s + 4, y + dy * s + bob); ctx.lineTo(cx + dx * s + 8, y + dy * s + bob - 5); ctx.stroke();
  }
  text(ctx, '!', cx + 22 * s, y - 26 * s, 20, '#d64541', 'center');
}

function drawWateringCan(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  // Spout with droplets.
  ctx.strokeStyle = '#5a7d9a'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14 * s, -6 * s); ctx.lineTo(-34 * s, 6 * s); ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  const drop = (t / 300) % 1;
  for (let i = 0; i < 3; i++) {
    const d = (drop + i / 3) % 1;
    ctx.beginPath();
    ctx.arc(-34 * s - d * 4, 8 * s + d * 26 * s, 3 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body.
  ctx.fillStyle = '#4a90b8';
  roundRect(ctx, -16 * s, -18 * s, 34 * s, 30 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#35719c';
  roundRect(ctx, -16 * s, -18 * s, 34 * s, 8 * s, 6 * s);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#35719c'; ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.arc(18 * s, -3 * s, 10 * s, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.restore();
}

function drawSeedPacket(ctx, crop, x, y, w, h, count, selected, affordable) {
  ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.panel;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = selected ? '#e8a100' : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 3 : 1.5;
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath(); ctx.arc(x + w / 2, y + 20, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crop.plant;
  ctx.beginPath(); ctx.arc(x + w / 2 - 5, y + 12, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + w / 2 + 5, y + 12, 4, 0, Math.PI * 2); ctx.fill();
  text(ctx, crop.name.slice(0, 7), x + w / 2, y + 38, 11, PALETTE.ink, 'center');
  text(ctx, `×${count}`, x + w / 2, y + 54, 13, count > 0 ? PALETTE.ink : '#b00', 'center');
  if (count === 0) text(ctx, `${crop.cost}c`, x + w / 2, y + 66, 10, '#888', 'center');
  if (!affordable && count === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
  }
}

export function drawGame(ctx, game) {
  const L = computeLayout();
  const t = game.time;
  const season = seasonOf(game.day);
  const weather = game.weather;

  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(1, season.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (weather === 'sunny' || weather === 'heatwave') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(1120, 70, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,77,0.35)';
    ctx.beginPath(); ctx.arc(1120, 70, 52, 0, Math.PI * 2); ctx.fill();
  }
  if (weather === 'rain' || weather === 'cloudy') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const [cx, cy, r] of [[300, 60, 46], [700, 44, 56], [1020, 70, 40]]) {
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 108, VIEW_W, 524);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 40; i++) {
    const bx = (i * 173) % VIEW_W;
    const by = 120 + ((i * 97) % 500);
    ctx.fillRect(bx, by, 3, 8);
  }
  // Fence along the top of the garden.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(40, 112, 1200, 8);
  for (let x = 50; x < 1240; x += 60) {
    ctx.fillRect(x, 100, 10, 26);
    ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x + 5, 92); ctx.lineTo(x + 10, 100); ctx.closePath(); ctx.fill();
  }
  // Scarecrow at the left edge.
  drawScarecrow(ctx, 34, 210, t);
  // Butterfly.
  const bx = 640 + Math.sin(t / 2400) * 320;
  const by = 150 + Math.sin(t / 900) * 26;
  ctx.fillStyle = '#ff9ecf';
  ctx.beginPath(); ctx.ellipse(bx - 6, by, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(bx + 6, by, 7, 5, 0.5, 0, Math.PI * 2); ctx.fill();

  // Beds.
  for (const plot of L.plots) {
    const p = game.garden.plotAt(plot.index);
    const wet = p.moisture > 50;
    ctx.fillStyle = wet ? PALETTE.soilWet : PALETTE.soil;
    roundRect(ctx, plot.x, plot.y, plot.w, plot.h, 14);
    ctx.fill();
    ctx.fillStyle = wet ? '#5d3d22' : PALETTE.soilRow;
    for (let r = 0; r < 3; r++) {
      roundRect(ctx, plot.x + 14, plot.y + 16 + r * 44, plot.w - 28, 30, 10);
      ctx.fill();
    }
    // Moisture drops.
    const drops = p.moisture > 66 ? 3 : p.moisture > 33 ? 2 : p.moisture > 5 ? 1 : 0;
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < drops ? '#6ec6ff' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(plot.x + plot.w - 20 - i * 16, plot.y + 14, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.cropId) {
      const crop = CROP_BY_ID[p.cropId];
      const stage = growthStage(p.growth);
      const cx = plot.x + plot.w / 2;
      const baseY = plot.y + plot.h - 26;
      drawPlant(ctx, crop, stage, cx, baseY, 1.15, t);
      if (stage === 4) {
        text(ctx, 'RIPE!', cx, plot.y + 26, 15, '#fff', 'center');
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3;
        roundRect(ctx, plot.x + 3, plot.y + 3, plot.w - 6, plot.h - 6, 12);
        ctx.stroke();
      } else {
        text(ctx, `${crop.name} · ${stageName(p.growth)}`, cx, plot.y + 26, 12, 'rgba(255,255,255,0.9)', 'center');
      }
    }
    if (p.weed) drawWeed(ctx, plot.x + 60, plot.y + plot.h - 30, 1, t);
    if (p.pest) drawPest(ctx, plot.x + plot.w / 2, plot.y + plot.h - 60, 1, t);
    if (game.hoverPlot === plot.index && game.screen === 'play') {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
      roundRect(ctx, plot.x + 2, plot.y + 2, plot.w - 4, plot.h - 4, 12);
      ctx.stroke();
    }
  }

  // Rain streaks.
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(120,170,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = (i * 97 + t / 8) % VIEW_W;
      const ry = (i * 61 + t / 3) % 520 + 108;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 16); ctx.stroke();
    }
  }

  drawTopBar(ctx, game, L, season);
  drawCalendarStrip(ctx, game, L, season);
  drawBottomBelt(ctx, game, L);
  drawFx(ctx, game);

  // Watering can in hand follows the mouse.
  if (game.tool === 'can' && game.screen === 'play' && game.mouse.inside && !game.shopOpen && !game.helpOpen) {
    drawWateringCan(ctx, game.mouse.x, game.mouse.y - 6, 1.1, t);
  }

  if (game.screen === 'title') drawTitle(ctx, game, L);
  if (game.screen === 'summary') drawSummary(ctx, game, L);
  if (game.screen === 'results') drawResults(ctx, game, L);
  if (game.shopOpen) drawShop(ctx, game, L);
  if (game.helpOpen) drawHelp(ctx, game, L);
  if (game.toast && t < game.toast.until) {
    ctx.fillStyle = 'rgba(44,33,24,0.92)';
    roundRect(ctx, 340, 588, 600, 36, 10);
    ctx.fill();
    text(ctx, game.toast.text, 640, 607, 16, '#fff8e7', 'center');
  }
}

function drawScarecrow(ctx, x, y, t) {
  ctx.strokeStyle = '#6e4525'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 30, y + 26); ctx.lineTo(x + 30, y + 26); ctx.stroke();
  ctx.fillStyle = '#e8a100';
  ctx.beginPath(); ctx.arc(x, y - 8, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(x - 18, y - 20, 36, 8);
  ctx.fillStyle = '#4d9e57';
  ctx.beginPath(); ctx.moveTo(x - 30, y + 26); ctx.lineTo(x + 30, y + 26); ctx.lineTo(x + 18, y + 78); ctx.lineTo(x - 18, y + 78); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d64541';
  ctx.beginPath(); ctx.arc(x - 5, y - 8, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 8, 2, 0, Math.PI * 2); ctx.fill();
}

function drawTopBar(ctx, game, L, season) {
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 0, VIEW_W, 56);
  text(ctx, '🌻 SUNPETAL ACRES', 20, 30, 24, '#ffd23e');
  text(ctx, `${season.name} · Day ${game.day + 1} of ${28}`, 300, 30, 17, '#fff8e7');
  text(ctx, `${weatherIcon(game.weather)} ${weatherName(game.weather)}`, 520, 30, 17, '#fff8e7');
  text(ctx, `🪙 ${game.coins}`, 700, 30, 20, '#ffd23e');
  text(ctx, `Goal ${500}c`, 800, 30, 14, '#cbb89a');
  button(ctx, L.endDayBtn, 'END DAY ⏎', '#ffb703', '#2c2118');
  button(ctx, L.muteBtn, game.muted ? '🔇' : '🔊', '#5a4632', '#fff8e7');
  button(ctx, L.helpBtn, '?', '#5a4632', '#fff8e7');
}

function button(ctx, r, label, bg, fg) {
  ctx.fillStyle = bg;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 + 1, r.h > 50 ? 15 : 14, fg, 'center');
}

function drawCalendarStrip(ctx, game, L, season) {
  ctx.fillStyle = 'rgba(255,243,214,0.95)';
  ctx.fillRect(0, 56, VIEW_W, 52);
  ctx.fillStyle = season.id === 'winter' ? '#4f7d8a' : season.id === 'autumn' ? '#c47a2e' : season.id === 'summer' ? '#e8a100' : '#5da83a';
  roundRect(ctx, 16, 64, 150, 36, 8);
  ctx.fill();
  text(ctx, `${season.name.toUpperCase()}`, 91, 83, 17, '#fff', 'center');
  // Seven day cells of this season.
  const firstDay = Math.floor(game.day / DAYS_PER_SEASON) * DAYS_PER_SEASON;
  for (let i = 0; i < DAYS_PER_SEASON; i++) {
    const d = firstDay + i;
    const x = 180 + i * 46;
    const isToday = d === game.day;
    const isPast = d < game.day;
    ctx.fillStyle = isToday ? '#ffd23e' : isPast ? '#d8c9a8' : '#fff';
    roundRect(ctx, x, 64, 40, 36, 7);
    ctx.fill();
    ctx.strokeStyle = isToday ? '#e8a100' : '#d9b878';
    ctx.lineWidth = isToday ? 3 : 1;
    ctx.stroke();
    text(ctx, `${i + 1}`, x + 20, 76, 14, '#2c2118', 'center');
    text(ctx, isPast ? '✓' : isToday ? '★' : '', x + 20, 92, 11, isToday ? '#b00' : '#3f9e4d', 'center');
  }
  text(ctx, season.bonus, 520, 82, 13, '#5a4632');
  // Forecast.
  text(ctx, 'Next:', 880, 82, 13, '#5a4632');
  forecastFrom(game.day).forEach((f, i) => {
    const x = 930 + i * 92;
    ctx.fillStyle = '#fff';
    roundRect(ctx, x, 64, 84, 36, 7);
    ctx.fill();
    ctx.strokeStyle = '#d9b878'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, `D${f.day + 1} ${weatherIcon(f.weather)}`, x + 42, 82, 13, '#2c2118', 'center');
  });
}

function drawBottomBelt(ctx, game, L) {
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 632, VIEW_W, 168);
  text(ctx, 'TOOLS  (keys 1–4)', 16, 640, 12, '#cbb89a');
  L.tools.forEach((r, i) => {
    const tool = TOOLS[i];
    const selected = game.tool === tool.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#5a4632';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd23e' : '#8a7358';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    const icon = tool.id === 'seeds' ? '🌱' : tool.id === 'can' ? '💧' : tool.id === 'harvest' ? '🧺' : '⛏';
    text(ctx, icon, r.x + r.w / 2, r.y + 20, 20, '#fff', 'center');
    text(ctx, tool.name, r.x + r.w / 2, r.y + 46, 11, selected ? '#2c2118' : '#fff8e7', 'center');
    text(ctx, `[${tool.key}]`, r.x + r.w / 2, r.y + 60, 10, selected ? '#2c2118' : '#cbb89a', 'center');
  });
  text(ctx, 'SEEDS — click a packet, then a bed (B = shop)', 420, 640, 12, '#cbb89a');
  L.seeds.forEach((r, i) => {
    const crop = CROPS[i];
    drawSeedPacket(ctx, crop, r.x, r.y, r.w, r.h, game.seeds[crop.id] ?? 0, game.tool === 'seeds' && game.selectedSeed === crop.id, game.coins >= crop.cost);
  });
  // Harvest basket.
  const b = L.basket;
  ctx.fillStyle = '#5a4632';
  roundRect(ctx, b.x, b.y, b.w, b.h, 8);
  ctx.fill();
  text(ctx, '🧺 HARVEST', b.x + 10, b.y + 14, 13, '#ffd23e');
  const held = CROPS.filter((c) => (game.harvest[c.id] ?? 0) > 0);
  if (held.length === 0) {
    text(ctx, 'Basket is empty', b.x + 10, b.y + 40, 13, '#cbb89a');
  } else {
    held.slice(0, 4).forEach((c, i) => {
      text(ctx, `${c.name} ×${game.harvest[c.id]}`, b.x + 10 + (i % 2) * 95, b.y + 36 + Math.floor(i / 2) * 18, 12, '#fff8e7');
    });
  }
  button(ctx, L.sellBtn, `SELL ALL (${game.basketValue}c)`, '#3f9e4d', '#fff');
  button(ctx, L.shopBtn, 'SEED SHOP  [B]', '#8a5a33', '#fff8e7');
  // Hint line.
  const tool = TOOLS.find((t) => t.id === game.tool);
  text(ctx, `✦ ${tool.hint}`, 16, 756, 15, '#fff8e7');
  button(ctx, L.soundBtn, game.muted ? '🔇 Sound off' : '🔊 Sound on', '#5a4632', '#fff8e7');
  button(ctx, L.restartBtn, '↺ Restart [R]', '#5a4632', '#fff8e7');
}

function drawFx(ctx, game) {
  const t = game.time;
  game.fx = game.fx.filter((f) => t - f.born < f.life);
  for (const f of game.fx) {
    const age = (t - f.born) / f.life;
    if (f.type === 'drops') {
      ctx.fillStyle = `rgba(110,198,255,${1 - age})`;
      for (let i = 0; i < 8; i++) {
        const dx = (i - 4) * 9;
        const dy = age * 46;
        ctx.beginPath();
        ctx.arc(f.x + dx, f.y + dy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (f.type === 'sparkle') {
      ctx.fillStyle = `rgba(255,215,0,${1 - age})`;
      ctx.font = 'bold 22px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', f.x, f.y - age * 30);
    } else if (f.type === 'coins') {
      ctx.fillStyle = `rgba(255,183,3,${1 - age})`;
      ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.label, f.x, f.y - age * 34);
    }
  }
}

function panel(ctx, r, title) {
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, title, r.x + r.w / 2, r.y + 30, 26, PALETTE.ink, 'center');
}

function drawTitle(ctx, game, L) {
  panel(ctx, L.titlePanel, '🌻 SUNPETAL ACRES');
  text(ctx, 'A tiny garden, a whole year. Plant, water, harvest, sell —', 640, 226, 17, PALETTE.ink, 'center');
  text(ctx, 'and turn 40 coins into a Master Gardener fortune in 28 days.', 640, 250, 17, PALETTE.ink, 'center');
  text(ctx, '🌱 Plant seeds   💧 Water the beds   🧺 Pick ripe crops   🪙 Sell at market', 640, 300, 16, '#5a4632', 'center');
  text(ctx, 'Each season rewards its own crops: plant in season for +50% and faster growth.', 640, 330, 15, '#5a4632', 'center');
  text(ctx, 'Rain waters for free. Heatwaves dry the soil. Aphids nibble — click them away!', 640, 356, 15, '#5a4632', 'center');
  text(ctx, 'Mouse to play · Keys 1–4 tools · Q/W change seed · Enter end day · R restart · M mute', 640, 398, 14, '#8a7358', 'center');
  button(ctx, L.startBtn, '▶  START GARDENING', '#3f9e4d', '#fff');
  text(ctx, 'An original game — art, music and code made for this garden.', 640, 446, 12, '#8a7358', 'center');
}

function drawSummary(ctx, game, L) {
  panel(ctx, L.summaryPanel, `☀  Day ${game.day + 1} — ${seasonOf(game.day).name}`);
  const lines = game.summary?.lines ?? [];
  let y = 200;
  text(ctx, `${weatherIcon(game.weather)} Today: ${weatherName(game.weather)} — ${({ sunny: 'A bright day. Soil dries a little.', cloudy: 'Soft light. Soil stays damp.', rain: 'Rain waters every bed for free!', heatwave: 'Scorching! Soil dries fast, crops rush.' })[game.weather]}`, 640, y, 15, PALETTE.ink, 'center');
  y += 44;
  if (lines.length === 0) text(ctx, 'A quiet night in the garden.', 640, y, 15, '#5a4632', 'center');
  for (const line of lines.slice(0, 7)) {
    text(ctx, `• ${line}`, 640, y, 15, PALETTE.ink, 'center');
    y += 26;
  }
  text(ctx, `Coins: ${game.coins}  ·  Ripe crops: ${game.garden.ripeCount()}  ·  Planted: ${game.garden.plantedCount()}/12`, 640, 540, 15, '#5a4632', 'center');
  button(ctx, L.summaryBtn, game.day >= 27 ? 'SEE THE HARVEST →' : `START DAY ${game.day + 1} →`, '#3f9e4d', '#fff');
}

function drawResults(ctx, game, L) {
  const r = game.results;
  panel(ctx, L.resultsPanel, '🌻  The Year in the Garden');
  text(ctx, r.grade, 640, 226, 34, '#e8a100', 'center');
  text(ctx, r.gradeLine, 640, 268, 16, PALETTE.ink, 'center');
  const rows = [
    ['Coins earned', `${r.coins}`],
    ['Crops harvested', `${r.harvested}`],
    ['Seeds planted', `${r.planted}`],
    ['Days watered', `${r.watered}`],
    ['Pests shooed', `${r.pests}`],
  ];
  let y = 320;
  for (const [k, v] of rows) {
    text(ctx, k, 480, y, 17, '#5a4632');
    text(ctx, v, 800, y, 17, PALETTE.ink, 'right');
    y += 34;
  }
  button(ctx, L.resultsBtn, '↺  PLANT A NEW YEAR', '#3f9e4d', '#fff');
}

function drawShop(ctx, game, L) {
  const p = L.shopPanel;
  panel(ctx, p, '🌱  SEED SHOP');
  text(ctx, `Your coins: ${game.coins}`, 640, 196, 16, PALETTE.ink, 'center');
  let y = 230;
  for (const crop of CROPS) {
    const owned = game.seeds[crop.id] ?? 0;
    ctx.fillStyle = '#fff';
    roundRect(ctx, p.x + 24, y, p.w - 48, 44, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(p.x + 48, y + 22, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, p.x + 70, y + 15, 16, PALETTE.ink);
    text(ctx, `${crop.blurb} · ${crop.days} day${crop.days > 1 ? 's' : ''} · sells ${crop.sell}c · ${crop.season} bonus`, p.x + 70, y + 33, 12, '#8a7358');
    text(ctx, `Own ${owned}`, p.x + 480, y + 22, 14, PALETTE.ink, 'center');
    const canBuy = game.coins >= crop.cost;
    button(ctx, { x: p.x + 540, y: y + 6, w: 110, h: 32 }, `BUY ${crop.cost}c`, canBuy ? '#3f9e4d' : '#aaa', '#fff');
    y += 52;
  }
  text(ctx, 'Click a BUY button, or press B / Esc to close.', 640, 622, 14, '#8a7358', 'center');
}

function drawHelp(ctx, game, L) {
  const p = L.helpPanel;
  panel(ctx, p, '❓  HOW TO PLAY');
  const lines = [
    ['1–4', 'Pick a tool: Seeds, Watering Can, Harvest Basket, Shovel'],
    ['Click', 'Use the tool on a bed. Click a seed packet to choose it.'],
    ['Q / W', 'Cycle through your seed packets'],
    ['Enter', 'End the day — crops grow overnight if the soil is damp'],
    ['B', 'Open the seed shop'],
    ['M', 'Mute the music and sounds'],
    ['R', 'Restart the year'],
    ['Esc', 'Close a panel'],
  ];
  let y = 230;
  for (const [k, v] of lines) {
    text(ctx, k, p.x + 60, y, 16, '#e8a100');
    text(ctx, v, p.x + 150, y, 15, PALETTE.ink);
    y += 36;
  }
  text(ctx, 'Tip: plant in season. A Spring radish grows a day faster', 640, 540, 14, '#5a4632', 'center');
  text(ctx, 'and sells for half as much again. Rain is free water!', 640, 564, 14, '#5a4632', 'center');
  text(ctx, 'Click anywhere to close.', 640, 606, 13, '#8a7358', 'center');
}

export { SEASONS };
