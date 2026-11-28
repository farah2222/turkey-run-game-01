// Gobble Dash — everything the eye sees, drawn fresh on canvas: Tilly the turkey,
// Farmer Bram, the farmyard, the barn and the kitchen, the HUD and every screen.
// No images, no copied art: every shape is drawn here, in one autumn palette.
import { DAMAGE, FARMER, GROUND_Y, OBSTACLES, PLAYER_X, STAGES, TURKEY, VIEW } from './config.js';
import { FARMER_AMBUSH, FARMER_SEARCH, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

const AUTUMN = ['#e07b39', '#d94f30', '#c98a2e', '#8a5a33', '#b8452c'];

/** A soft vertical gradient. */
function vGradient(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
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

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The turkey: a fanned tail, a round brown body, a red wattle and running legs. */
export function drawTurkey(ctx, state, x, y, opts = {}) {
  const p = state.player;
  const sliding = opts.sliding ?? p.sliding;
  const hidden = opts.hidden ?? p.hidden;
  const cycle = p.runCycle;
  const squash = 1 + (p.squash || 0);
  const legSwing = p.grounded && !sliding ? Math.sin(cycle) * 9 : 0;
  const airTuck = !p.grounded;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  if (hidden) {
    // Only the tail feathers poke out of the haystack.
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.translate(-8 + i * 10, -26);
      ctx.rotate(-0.5 + i * 0.5);
      ctx.fillStyle = AUTUMN[i + 1];
      ellipse(ctx, 0, -14, 5, 15);
      ctx.restore();
    }
    ctx.restore();
    return;
  }
  // Tail fan: five feathers, fanned up behind the body.
  ctx.save();
  ctx.translate(-22, -18);
  for (let i = 0; i < 5; i++) {
    const angle = -1.15 + i * 0.42;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = AUTUMN[i % AUTUMN.length];
    ellipse(ctx, 0, -24, 7, 26);
    ctx.fillStyle = '#f7e8c8';
    ellipse(ctx, 0, -40, 3, 7);
    ctx.restore();
  }
  ctx.restore();
  // Legs: two orange sticks, swinging while running, tucked while jumping.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const legY = sliding ? 8 : 0;
  if (sliding) {
    ctx.beginPath();
    ctx.moveTo(-6, 26 + legY);
    ctx.lineTo(16, 28 + legY);
    ctx.moveTo(6, 26 + legY);
    ctx.lineTo(26, 28 + legY);
    ctx.stroke();
  } else if (airTuck) {
    ctx.beginPath();
    ctx.moveTo(-8, 24);
    ctx.lineTo(-2, 34);
    ctx.moveTo(8, 24);
    ctx.lineTo(14, 34);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-8, 24);
    ctx.lineTo(-8 + legSwing, 36);
    ctx.moveTo(8, 24);
    ctx.lineTo(8 - legSwing, 36);
    ctx.stroke();
  }
  // Body: a plump brown oval, flattened while sliding.
  ctx.fillStyle = '#7a4a21';
  if (sliding) ellipse(ctx, 0, 6, 34, 16);
  else ellipse(ctx, 0, 0, 30, 28);
  // Wing.
  ctx.fillStyle = '#5d3413';
  ctx.save();
  ctx.translate(-4, sliding ? 2 : -2);
  ctx.rotate(sliding ? 0.25 : -0.15);
  ellipse(ctx, 0, 0, 16, 11);
  ctx.restore();
  // Neck and head, bobbing with the run.
  const bob = p.grounded && !sliding ? Math.sin(cycle * 2) * 1.5 : 0;
  const headX = sliding ? 26 : 22;
  const headY = (sliding ? -12 : -30) + bob;
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(headX - 5, headY + 6, 10, 16);
  ctx.fillStyle = '#8a5a33';
  ellipse(ctx, headX, headY, 11, 10);
  // Wattle and beak.
  ctx.fillStyle = '#d9382b';
  ellipse(ctx, headX + 6, headY + 8, 4, 7);
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 1);
  ctx.lineTo(headX + 20, headY + 3);
  ctx.lineTo(headX + 8, headY + 6);
  ctx.closePath();
  ctx.fill();
  // Eye, wide with panic.
  ctx.fillStyle = '#ffffff';
  ellipse(ctx, headX + 3, headY - 3, 3.4, 3.4);
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, headX + 4, headY - 3, 1.7, 1.7);
  ctx.restore();
}

/** Farmer Bram: straw hat, red plaid shirt, blue overalls, pitchfork in hand. */
export function drawFarmer(ctx, state, x, y, opts = {}) {
  const f = state.farmer;
  const searching = opts.searching ?? false;
  const bob = Math.abs(Math.sin(f.bob)) * 3;
  ctx.save();
  ctx.translate(x, y - bob);
  const runSwing = searching ? 0 : Math.sin(f.bob) * 8;
  // Legs: overalls blue, boots brown.
  ctx.strokeStyle = '#3b5b8c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 8);
  ctx.lineTo(-6 + runSwing, 34);
  ctx.moveTo(8, 8);
  ctx.lineTo(8 - runSwing, 34);
  ctx.stroke();
  ctx.fillStyle = '#5d3413';
  ellipse(ctx, -6 + runSwing, 36, 7, 4);
  ellipse(ctx, 8 - runSwing, 36, 7, 4);
  // Body: red plaid shirt, belly first.
  ctx.fillStyle = '#b8452c';
  ellipse(ctx, 0, -8, 20, 22);
  ctx.fillStyle = '#3b5b8c';
  ctx.fillRect(-14, -4, 28, 16);
  ctx.fillStyle = '#2c476e';
  ctx.fillRect(-14, 2, 28, 3);
  // Arm, holding the pitchfork forward.
  ctx.strokeStyle = '#b8452c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(8, -14);
  ctx.lineTo(26, -2);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -30);
  ctx.lineTo(30, 6);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 4, -30);
    ctx.lineTo(24 + i * 5, -42);
    ctx.stroke();
  }
  // Head, moustache and straw hat.
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, 4, -36, 11, 11);
  ctx.fillStyle = '#f5deb3';
  ellipse(ctx, 4, -44, 13, 5);
  ctx.fillStyle = '#e8c95c';
  ellipse(ctx, 4, -47, 15, 5);
  ctx.fillStyle = '#d9b64a';
  ctx.fillRect(-8, -58, 24, 9);
  ctx.fillStyle = '#5d3413';
  ctx.fillRect(-2, -30, 12, 3);
  ctx.fillStyle = '#1c1410';
  ellipse(ctx, 9, -38, 1.8, 1.8);
  // A "?" floats over him while he searches; a "!" while he is onto the turkey.
  if (searching) {
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 4, -72);
  } else if (f.spottedFlash > 0) {
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 4, -72);
  }
  ctx.restore();
}

function drawCloud(ctx, x, y, scale, alpha = 0.85) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#fff6e0';
  ellipse(ctx, x, y, 34 * scale, 16 * scale);
  ellipse(ctx, x + 22 * scale, y + 4 * scale, 26 * scale, 13 * scale);
  ellipse(ctx, x - 24 * scale, y + 5 * scale, 22 * scale, 11 * scale);
  ctx.restore();
}

function drawPumpkin(ctx, x, y, s) {
  ctx.fillStyle = '#e07b39';
  ellipse(ctx, x, y, 16 * s, 13 * s);
  ctx.fillStyle = '#d96a1e';
  ellipse(ctx, x - 7 * s, y, 7 * s, 12 * s);
  ellipse(ctx, x + 7 * s, y, 7 * s, 12 * s);
  ctx.fillStyle = '#5d7a2e';
  ctx.fillRect(x - 2 * s, y - 18 * s, 4 * s, 8 * s);
}

function drawBarn(ctx, x, y, s) {
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(x - 70 * s, y - 90 * s, 140 * s, 90 * s);
  ctx.fillStyle = '#8a2f1e';
  ctx.beginPath();
  ctx.moveTo(x - 78 * s, y - 90 * s);
  ctx.lineTo(x, y - 130 * s);
  ctx.lineTo(x + 78 * s, y - 90 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a5a33';
  ctx.fillRect(x - 22 * s, y - 52 * s, 44 * s, 52 * s);
  ctx.strokeStyle = '#f7e8c8';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, y - 52 * s);
  ctx.lineTo(x + 22 * s, y);
  ctx.moveTo(x + 22 * s, y - 52 * s);
  ctx.lineTo(x - 22 * s, y);
  ctx.stroke();
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(x - 52 * s, y - 76 * s, 20 * s, 20 * s);
  ctx.fillRect(x + 32 * s, y - 76 * s, 20 * s, 20 * s);
}

function drawTree(ctx, x, y, s) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 5 * s, y - 60 * s, 10 * s, 60 * s);
  ctx.fillStyle = '#c96a1e';
  ellipse(ctx, x, y - 78 * s, 34 * s, 26 * s);
  ctx.fillStyle = '#d94f30';
  ellipse(ctx, x - 22 * s, y - 62 * s, 20 * s, 16 * s);
  ctx.fillStyle = '#e8a13c';
  ellipse(ctx, x + 22 * s, y - 64 * s, 20 * s, 16 * s);
}

function drawCorn(ctx, x, y, bob) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bob) * 3);
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, 0, 0, 8, 13);
  ctx.strokeStyle = '#d9a13c';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 4, -11);
    ctx.lineTo(i * 4, 11);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d7a2e';
  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.lineTo(-14, 16);
  ctx.lineTo(-4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, 6);
  ctx.lineTo(14, 16);
  ctx.lineTo(4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, x, y) {
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(x - 4, y - 46, 8, 46);
  ctx.fillRect(x + 26, y - 46, 8, 46);
  ctx.fillRect(x - 8, y - 40, 46, 6);
  ctx.fillRect(x - 8, y - 22, 46, 6);
}

function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#d9a13c';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#b57f22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 22, 0, Math.PI * 2);
  ctx.stroke();
}

function drawHaystack(ctx, x, y, w, h) {
  ctx.fillStyle = '#e8c95c';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.quadraticCurveTo(x + w / 2, y - h * 0.7, x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a13c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 12 + i * 16, y + h - 6);
    ctx.quadraticCurveTo(x + 14 + i * 16, y + h * 0.35, x + 16 + i * 16, y + h - 10);
    ctx.stroke();
  }
}

function drawOven(ctx, x, y, w, h, flameOn, phase) {
  // A big farmhouse oven, its door glowing, flame licking out of the top.
  ctx.fillStyle = '#5d5d66';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#3c3c44';
  roundRect(ctx, x + 8, y + 12, w - 16, h - 24, 6);
  ctx.fill();
  const glow = flameOn ? '#ff9d2e' : '#7a3c1e';
  ctx.fillStyle = glow;
  roundRect(ctx, x + 16, y + 22, w - 32, h - 44, 4);
  ctx.fill();
  ctx.fillStyle = '#2c2c33';
  ctx.fillRect(x + 14, y + h - 16, w - 28, 6);
  ctx.fillStyle = '#c9c9c9';
  for (let i = 0; i < 3; i++) ellipse(ctx, x + 26 + i * 20, y + 8, 3, 3);
  if (flameOn) {
    const flick = Math.sin(phase * 3) * 6;
    ctx.fillStyle = '#ff7b1c';
    ctx.beginPath();
    ctx.moveTo(x + 16, y);
    ctx.quadraticCurveTo(x + w * 0.3, y - 52 - flick, x + w * 0.5, y - 66 - flick);
    ctx.quadraticCurveTo(x + w * 0.7, y - 50 - flick, x + w - 16, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.32, y);
    ctx.quadraticCurveTo(x + w * 0.45, y - 34 - flick, x + w * 0.55, y - 40 - flick);
    ctx.quadraticCurveTo(x + w * 0.65, y - 30 - flick, x + w * 0.68, y);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, x, y, w, h) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.fillStyle = '#c9c9c9';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 6, -h / 2);
  ctx.lineTo(w / 2 - 14, -h / 2);
  ctx.lineTo(w / 2, 0);
  ctx.lineTo(w / 2 - 14, h / 2);
  ctx.lineTo(-w / 2 + 6, h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3413';
  roundRect(ctx, -w / 2, -h / 2 + 2, 16, h - 4, 4);
  ctx.fill();
  ctx.restore();
}

function drawRollingPin(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(Math.sin(time * 6) * 0.08);
  ctx.fillStyle = '#d9b48a';
  roundRect(ctx, -w / 2 + 8, -h / 2, w - 16, h, h / 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(-w / 2, -3, 8, 6);
  ctx.fillRect(w / 2 - 8, -3, 8, 6);
  ctx.restore();
}

function drawObstacle(ctx, state, o) {
  const t = state.time;
  if (o.kind === 'fence') drawFence(ctx, o.x, o.y + o.height);
  else if (o.kind === 'haybale') drawHayBale(ctx, o.x, o.y, o.width, o.height);
  else if (o.kind === 'puddle') {
    ctx.fillStyle = '#7a5a8c';
    ellipse(ctx, o.x + o.width / 2, o.y + o.height / 2, o.width / 2, o.height / 2);
    ctx.fillStyle = '#a98ac2';
    ellipse(ctx, o.x + o.width / 2 - 12, o.y + o.height / 2 - 2, 14, 3);
  } else if (o.kind === 'crate') {
    ctx.fillStyle = '#a9743f';
    ctx.fillRect(o.x, o.y, o.width, o.height);
    ctx.strokeStyle = '#7a4a21';
    ctx.lineWidth = 3;
    ctx.strokeRect(o.x + 2, o.y + 2, o.width - 4, o.height - 4);
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(o.x + o.width, o.y + o.height);
    ctx.moveTo(o.x + o.width, o.y);
    ctx.lineTo(o.x, o.y + o.height);
    ctx.stroke();
  } else if (o.kind === 'pitchfork') {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(o.x + 15, o.y + o.height);
    ctx.lineTo(o.x + 15, o.y + 14);
    ctx.stroke();
    ctx.strokeStyle = '#c9c9c9';
    ctx.lineWidth = 2.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(o.x + 15 + i * 7, o.y + 14);
      ctx.lineTo(o.x + 15 + i * 9, o.y);
      ctx.stroke();
    }
  } else if (o.kind === 'beam') {
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(o.x, o.y, o.width, 12);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(o.x, o.y + 12, o.width, 6);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('DUCK!', o.x + o.width / 2, o.y - 8);
  } else if (o.kind === 'oven') {
    drawOven(ctx, o.x, o.y, o.width, o.height, o.flameOn, o.flamePhase);
  } else if (o.kind === 'knife') {
    drawKnife(ctx, o.x, o.y, o.width, o.height);
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KNIFE!', o.x + o.width / 2, o.y - 8);
  } else if (o.kind === 'rollingpin') {
    drawRollingPin(ctx, o.x, o.y, o.width, o.height, t);
  } else if (o.kind === 'pot') {
    ctx.fillStyle = '#3c3c44';
    roundRect(ctx, o.x, o.y, o.width, o.height, 8);
    ctx.fill();
    ctx.fillStyle = '#5d5d66';
    ellipse(ctx, o.x + o.width / 2, o.y + 6, o.width / 2 - 4, 6);
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(o.x + o.width / 2, o.y + 2, 10, Math.PI, 0);
    ctx.fill();
  } else if (o.kind === 'ambush') {
    drawFarmer(ctx, state, o.x + 28, o.y + o.height, { searching: false });
    ctx.fillStyle = '#ff5a3c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', o.x + o.width / 2, o.y - 10);
  }
}

function drawBackground(ctx, state) {
  const stage = STAGES[state.stage];
  const scroll = state.distance * 9;
  ctx.fillStyle = vGradient(ctx, 0, GROUND_Y, stage.sky[0], stage.sky[1]);
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun and clouds drift slowly with the run.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 830 - (scroll * 0.02) % 120, 74, 34, 34);
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, 830 - (scroll * 0.02) % 120, 74, 26, 26);
  drawCloud(ctx, 180 - ((scroll * 0.05) % 1100), 80, 1);
  drawCloud(ctx, 560 - ((scroll * 0.07) % 1100), 130, 0.8);
  drawCloud(ctx, 900 - ((scroll * 0.04) % 1100), 60, 1.2, 0.7);
  if (state.stage === 0) {
    // The farmyard: rolling hills, the red barn, autumn trees, pumpkins.
    ctx.fillStyle = '#c98a4e';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(240, GROUND_Y - 90, 520, GROUND_Y - 20);
    ctx.quadraticCurveTo(760, GROUND_Y - 70, 960, GROUND_Y - 10);
    ctx.lineTo(960, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    drawBarn(ctx, 700 - ((scroll * 0.3) % 1400), GROUND_Y - 6, 0.9);
    drawTree(ctx, 150 - ((scroll * 0.45) % 1100), GROUND_Y, 1);
    drawTree(ctx, 480 - ((scroll * 0.45) % 1100), GROUND_Y, 0.8);
    drawTree(ctx, 860 - ((scroll * 0.45) % 1100), GROUND_Y, 1.1);
    drawPumpkin(ctx, 320 - ((scroll * 0.6) % 1100), GROUND_Y - 12, 1);
    drawPumpkin(ctx, 620 - ((scroll * 0.6) % 1100), GROUND_Y - 10, 0.8);
  } else if (state.stage === 1) {
    // The barn: plank walls, a hayloft window, hanging lanterns.
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    ctx.fillStyle = '#6b3d1a';
    for (let x = -((scroll * 0.4) % 90); x < VIEW.width; x += 90) ctx.fillRect(x, 0, 6, GROUND_Y);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(120, 60, 120, 90);
    ctx.fillStyle = '#3c2a12';
    ctx.fillRect(132, 72, 96, 66);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(180, 72);
    ctx.lineTo(228, 72);
    ctx.lineTo(228, 138);
    ctx.lineTo(180, 138);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a13c';
    for (let i = 0; i < 4; i++) {
      const lx = 320 + i * 180 - ((scroll * 0.5) % 180);
      ctx.fillRect(lx - 3, 40, 6, 26);
      ellipse(ctx, lx, 84, 14, 18);
      ctx.fillStyle = '#ffd23c';
      ellipse(ctx, lx, 84, 8, 11);
      ctx.fillStyle = '#e8a13c';
    }
    drawHayBale(ctx, 60 - ((scroll * 0.55) % 1100), GROUND_Y - 46, 64, 46);
    drawHayBale(ctx, 780 - ((scroll * 0.55) % 1100), GROUND_Y - 46, 64, 46);
  } else {
    // The kitchen: warm wall, a window on the autumn yard, shelves, a tiled floor.
    ctx.fillStyle = '#e8c9a0';
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    ctx.fillStyle = '#d9b48a';
    ctx.fillRect(0, 200, VIEW.width, 10);
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(90, 50, 150, 130);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(82, 42, 166, 146);
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(90, 50, 150, 130);
    ctx.fillStyle = '#c96a1e';
    ellipse(ctx, 150, 150, 40, 26);
    ctx.fillStyle = '#5d7a2e';
    ellipse(ctx, 210, 160, 30, 18);
    ctx.fillStyle = '#3c3c44';
    for (let i = 0; i < 4; i++) {
      ellipse(ctx, 380 + i * 90 - ((scroll * 0.3) % 90), 120, 26, 8);
      ellipse(ctx, 380 + i * 90 - ((scroll * 0.3) % 90), 138, 20, 20);
    }
    ctx.fillStyle = '#b8452c';
    ctx.fillRect(700, 90, 180, 14);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#e07b39', '#c98a2e', '#8a5a33'][i];
      roundRect(ctx, 716 + i * 54, 104, 40, 46, 6);
      ctx.fill();
    }
  }
  // The ground: dirt path, barn floor, or kitchen tiles.
  if (state.stage === 2) {
    ctx.fillStyle = '#f7e8c8';
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.strokeStyle = '#d9b48a';
    ctx.lineWidth = 2;
    for (let x = -((scroll) % 60); x < VIEW.width; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
    for (let y = GROUND_Y + 30; y < VIEW.height; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = vGradient(ctx, GROUND_Y, VIEW.height, stage.groundTop, stage.ground);
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = -((scroll) % 90); x < VIEW.width; x += 90) {
      ellipse(ctx, x + 30, GROUND_Y + 62, 26, 6);
    }
  }
}

function drawLeaves(ctx, state) {
  for (const leaf of state.leaves) {
    ctx.save();
    ctx.translate(leaf.x, leaf.y);
    ctx.rotate(leaf.angle);
    ctx.fillStyle = AUTUMN[Math.floor(Math.abs(leaf.angle * 7)) % AUTUMN.length];
    ellipse(ctx, 0, 0, leaf.size, leaf.size * 0.55);
    ctx.restore();
  }
}

function drawParticles(ctx, state) {
  for (const pt of state.particles) {
    const alpha = Math.max(0, pt.life / pt.max);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.angle);
    if (pt.kind === 'feather') {
      ctx.fillStyle = '#8a5a33';
      ellipse(ctx, 0, 0, pt.size, pt.size * 0.5);
      ctx.fillStyle = '#f7e8c8';
      ellipse(ctx, 0, 0, pt.size * 0.4, pt.size * 0.2);
    } else if (pt.kind === 'dust') {
      ctx.fillStyle = '#c9a06a';
      ellipse(ctx, 0, 0, pt.size, pt.size * 0.6);
    } else {
      ctx.fillStyle = '#ffd23c';
      ellipse(ctx, 0, 0, pt.size, pt.size * 0.5);
    }
    ctx.restore();
  }
}

function drawPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const pop of state.popups) {
    const alpha = Math.max(0, pop.life / pop.max);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(60,30,10,0.8)';
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

function drawFarmerChase(ctx, state) {
  const f = state.farmer;
  if (f.state === FARMER_SEARCH && f.searchTarget) {
    const x = f.searchX ?? f.searchTarget.x + f.searchTarget.width / 2;
    drawFarmer(ctx, state, x, GROUND_Y + 36, { searching: true });
    return;
  }
  if (f.state === FARMER_AMBUSH) return; // The ambush farmer is drawn at his obstacle.
  // The gap, squeezed onto the screen so Bram is always breathing down Tilly's neck.
  const x = PLAYER_X - f.gap * 0.55;
  if (x < -70) {
    // Too far to see: a warning arrow at the screen's edge says he is coming.
    ctx.fillStyle = '#b8452c';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('FARMER ' + Math.round(f.gap) + 'm BACK', 14, 92);
    return;
  }
  drawFarmer(ctx, state, x, GROUND_Y + 36);
  // His shadow of a threat: the closer he is, the redder the edge glows.
  if (f.gap < 120) {
    ctx.fillStyle = `rgba(217, 56, 43, ${0.14 * (1 - f.gap / 120)})`;
    ctx.fillRect(0, 0, 60, VIEW.height);
  }
}

function drawHud(ctx, state) {
  const s = state;
  const p = s.player;
  ctx.save();
  // Top bar: score, distance, corn, stage and the farmer meter.
  ctx.fillStyle = 'rgba(40, 22, 8, 0.55)';
  roundRect(ctx, 12, 10, 936, 56, 10);
  ctx.fill();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('SCORE ' + Math.floor(s.score), 26, 34);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('DIST ' + Math.floor(s.distance) + 'm / ' + 1500 + 'm', 26, 56);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('CORN x' + s.corn, 300, 34);
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('STAGE ' + (s.stage + 1) + ' — ' + STAGES[s.stage].name, 300, 56);
  // Hearts.
  for (let i = 0; i < DAMAGE.hearts; i++) {
    const hx = 560 + i * 34;
    const hy = 34;
    ctx.fillStyle = i < s.lives ? '#ff5a3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 12, hy - 6, hx - 4, hy - 14, hx, hy - 5);
    ctx.bezierCurveTo(hx + 4, hy - 14, hx + 12, hy - 6, hx, hy + 6);
    ctx.closePath();
    ctx.fill();
  }
  // The farmer meter: how far behind Bram is.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 680, 22, 180, 12, 6);
  ctx.fill();
  const gapFrac = Math.max(0, Math.min(1, s.farmer.gap / FARMER.maxGap));
  ctx.fillStyle = gapFrac > 0.5 ? '#b8f7a0' : gapFrac > 0.25 ? '#ffd23c' : '#ff5a3c';
  roundRect(ctx, 680, 22, 180 * gapFrac, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FARMER', 680, 50);
  ctx.fillStyle = '#ffd23c';
  ctx.fillText(Math.round(s.farmer.gap) + 'm', 820, 50);
  // Dash stamina.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 880, 22, 54, 12, 6);
  ctx.fill();
  const dashFrac = p.dashCooldown <= 0 ? 1 : 1 - p.dashCooldown / TURKEY.dashCooldown;
  ctx.fillStyle = '#7ec8f7';
  roundRect(ctx, 880, 22, 54 * dashFrac, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('DASH', 880, 50);
  // Stage progress: the whole escape as one bar.
  ctx.fillStyle = 'rgba(40, 22, 8, 0.45)';
  roundRect(ctx, 12, 72, 936, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#e07b39';
  roundRect(ctx, 12, 72, 936 * Math.min(1, s.distance / 1500), 10, 5);
  ctx.fill();
  for (let i = 1; i < 3; i++) {
    ctx.fillStyle = '#fff3c4';
    ctx.fillRect(12 + (936 * i) / 3 - 1, 72, 2, 10);
  }
  // Hints, and the hide prompt when a haystack is near.
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(255,243,196,0.85)';
  ctx.fillText('SPACE jump · ↓ slide / hide · SHIFT dash · P pause · M sound', 26, VIEW.height - 14);
  if (!p.hidden && p.grounded) {
    const box = { x: PLAYER_X, y: p.y, width: TURKEY.width, height: TURKEY.height };
    for (const h of s.haystacks) {
      if (!h.searched && Math.abs(h.x - PLAYER_X) < 130) {
        ctx.fillStyle = '#ffe9a8';
        ctx.font = 'bold 16px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('HOLD ↓ TO HIDE!', h.x + h.width / 2, h.y - 14);
        ctx.textAlign = 'left';
      }
    }
    void box;
  }
  // Stage banner.
  if (s.banner && s.bannerTimer > 0) {
    const alpha = Math.min(1, s.bannerTimer);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = 'rgba(60,30,10,0.9)';
    ctx.strokeText(s.banner.title, VIEW.width / 2, 190);
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(s.banner.title, VIEW.width / 2, 190);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.strokeText(s.banner.sub, VIEW.width / 2, 222);
    ctx.fillStyle = '#ffd23c';
    ctx.fillText(s.banner.sub, VIEW.width / 2, 222);
    ctx.restore();
  }
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  drawBackground(ctx, { ...state, stage: 0, distance: 0, time: state.time });
  drawHayBale(ctx, 90, GROUND_Y - 52, 70, 52);
  drawHayBale(ctx, 800, GROUND_Y - 52, 70, 52);
  drawPumpkin(ctx, 700, GROUND_Y - 12, 1.1);
  // Tilly waits between the tree and the pumpkin, out of the title text's way.
  drawTurkey(ctx, { ...state, player: { ...state.player, runCycle: 0, grounded: true, sliding: false, hidden: false, squash: 0 } }, 235, GROUND_Y);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(40, 22, 8, 0.45)';
  roundRect(ctx, 130, 66, 700, 150, 16);
  ctx.fill();
  ctx.font = 'bold 64px Georgia, serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = 'rgba(60,30,10,0.9)';
  ctx.strokeText('GOBBLE DASH', 480, 132);
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('GOBBLE DASH', 480, 132);
  ctx.font = 'italic bold 26px Georgia, serif';
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('The Great Turkey Escape', 480, 168);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Thanksgiving is coming. Farmer Bram has the oven on and the carving knife out.', 480, 198);
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  const blink = 0.65 + Math.sin(state.time * 4) * 0.35;
  ctx.globalAlpha = blink;
  ctx.fillText('Press ENTER or CLICK to run!', 480, 300);
  ctx.globalAlpha = 1;
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('SPACE / ↑ jump · ↓ slide & hide in haystacks · SHIFT gobble-dash', 480, 336);
  ctx.fillText('Jump the fences, duck the knives, dodge the oven — reach the woods, 1500m away.', 480, 362);
  if (state.best > 0) {
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText('Best escape: ' + Math.floor(state.best) + ' points · ' + state.bestDistance + 'm', 480, 396);
  }
  ctx.fillStyle = 'rgba(255,243,196,0.8)';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('An original game — drawn, coded and scored by its maker. No turkeys were harmed.', 480, 520);
  ctx.restore();
}

function drawEnd(ctx, state, escaped) {
  ctx.save();
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.8)' : 'rgba(60, 16, 8, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  if (escaped) {
    ctx.font = 'bold 58px Georgia, serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(20,50,15,0.9)';
    ctx.strokeText('ESCAPED!', 480, 150);
    ctx.fillStyle = '#b8f7a0';
    ctx.fillText('ESCAPED!', 480, 150);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText('Tilly made it to the woods — no Thanksgiving dinner today!', 480, 190);
    drawTurkey(ctx, { ...state, player: { ...state.player, runCycle: 0, grounded: true, sliding: false, hidden: false, squash: 0 } }, 480, 300);
  } else {
    ctx.font = 'bold 58px Georgia, serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = 'rgba(60,20,8,0.9)';
    ctx.strokeText('CAUGHT!', 480, 150);
    ctx.fillStyle = '#ff8a70';
    ctx.fillText('CAUGHT!', 480, 150);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillStyle = '#fff3c4';
    ctx.fillText(state.overReason || 'Farmer Bram got his turkey.', 480, 190);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('The oven was already warm… but Tilly will try again.', 480, 220);
    drawFarmer(ctx, { ...state, farmer: { ...state.farmer, bob: 0, spottedFlash: 0 } }, 480, 330, { searching: false });
  }
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillStyle = '#ffd23c';
  ctx.fillText('SCORE ' + Math.floor(state.score) + '   ·   DISTANCE ' + Math.floor(state.distance) + 'm   ·   CORN x' + state.corn, 480, 400);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#fff3c4';
  const bestLine = state.score >= state.best && state.score > 0 ? 'NEW BEST! ' : 'Best: ';
  ctx.fillText(bestLine + Math.floor(state.best) + ' points · ' + state.bestDistance + 'm', 480, 432);
  const blink = 0.65 + Math.sin(state.time * 4) * 0.35;
  ctx.globalAlpha = blink;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Press R or CLICK to run again', 480, 478);
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(60,30,10,0.9)';
  ctx.strokeText('PAUSED', 480, 250);
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('PAUSED', 480, 250);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Press P to keep running — the farmer waits for no turkey.', 480, 292);
  ctx.restore();
}

/** Draw one frame for the state's screen. */
export function render(ctx, state) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  if (state.shake > 0) {
    const mag = state.shake * 22;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  if (state.screen === SCREEN_TITLE) {
    drawTitle(ctx, state);
    ctx.restore();
    return;
  }
  drawBackground(ctx, state);
  drawLeaves(ctx, state);
  for (const h of state.haystacks) drawHaystack(ctx, h.x, h.y, h.width, h.height);
  for (const c of state.pickups) {
    if (!c.taken) drawCorn(ctx, c.x, c.y, c.bob);
  }
  for (const o of state.obstacles) drawObstacle(ctx, state, o);
  drawFarmerChase(ctx, state);
  const p = state.player;
  const flash = p.invulnerable > 0 && Math.floor(state.time * 14) % 2 === 0;
  if (!flash) drawTurkey(ctx, state, PLAYER_X + 30, p.y + TURKEY.height);
  drawParticles(ctx, state);
  drawPopups(ctx, state);
  drawHud(ctx, state);
  if (state.flash > 0) {
    ctx.globalAlpha = Math.max(0, state.flash / 0.18) * 0.35;
    ctx.fillStyle = state.flashColor;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.globalAlpha = 1;
  }
  if (state.screen === SCREEN_PAUSED) drawPaused(ctx);
  if (state.screen === SCREEN_CAUGHT) drawEnd(ctx, state, false);
  if (state.screen === SCREEN_ESCAPED) drawEnd(ctx, state, true);
  ctx.restore();
}
