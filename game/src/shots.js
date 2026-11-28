// Gobble Dash — the four staged screenshot moments, read from the page query
// string (?shot=title|farmyard|kitchen|escaped). Staging only sets the same state
// a player could reach by playing; it never edits pixels, and every value is
// fixed, so the same shot always renders the same frame.
import { GROUND_Y, TURKEY } from './config.js';
import { SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

export const SHOT_NAMES = ['title', 'farmyard', 'kitchen', 'escaped'];

export function isShotName(name) {
  return SHOT_NAMES.includes(name);
}

/** Put the turkey mid-jump over a fence, the farmer close behind. */
function stageFarmyard(world) {
  const s = world.state;
  s.screen = SCREEN_PLAY;
  s.distance = 212;
  s.score = 1240;
  s.corn = 6;
  s.lives = 3;
  s.stage = 0;
  s.banner = null;
  s.bannerTimer = 0;
  s.farmer.gap = 92;
  s.player.y = GROUND_Y - TURKEY.height - 74;
  s.player.vy = -220;
  s.player.grounded = false;
  s.player.runCycle = 2.4;
  world.spawnObstacle('fence', 300);
  world.spawnObstacle('haybale', 520);
  world.spawnObstacle('puddle', 700);
  world.spawnHaystack(830);
  world.spawnCorn(420, GROUND_Y - 150);
  world.spawnCorn(462, GROUND_Y - 168);
  world.spawnCorn(504, GROUND_Y - 150);
  s.pickups.push({ x: 640, y: GROUND_Y - 120, taken: false, bob: 0.4 });
  world.addPopup(300, 300, 'CLOSE! +15', '#b8f7a0');
  world.burstDust(200, GROUND_Y, 4);
}

/** The kitchen at its worst: a flaming oven, a flying knife, a rolling pin. */
function stageKitchen(world) {
  const s = world.state;
  s.screen = SCREEN_PLAY;
  s.distance = 1180;
  s.score = 8930;
  s.corn = 17;
  s.lives = 2;
  s.stage = 2;
  s.banner = null;
  s.bannerTimer = 0;
  s.farmer.gap = 64;
  s.player.sliding = true;
  s.player.slideTimer = 0.4;
  s.player.grounded = true;
  s.player.runCycle = 5.1;
  const oven = world.spawnObstacle('oven', 420);
  oven.flameOn = true;
  oven.flamePhase = 1.2;
  world.spawnObstacle('knife', 620);
  world.spawnObstacle('rollingpin', 780);
  world.spawnObstacle('pot', 880);
  world.spawnCorn(560, GROUND_Y - 130);
  world.spawnCorn(602, GROUND_Y - 148);
  world.addPopup(420, 250, 'OVEN! JUMP IT!', '#ffd23c');
  world.burstSparks(470, GROUND_Y - 90, 8);
}

/** The escape, won: the end screen with the final tally. */
function stageEscaped(world) {
  const s = world.state;
  s.screen = SCREEN_ESCAPED;
  s.distance = 1500;
  s.score = 15240;
  s.corn = 21;
  s.lives = 2;
  s.stage = 2;
  s.best = 15240;
  s.bestDistance = 1500;
  s.banner = null;
  s.bannerTimer = 0;
}

/**
 * Set the world to the named scene and return the screen to draw over it.
 * Any other name is the title screen.
 */
export function applyShot(world, name) {
  world.reset(7);
  if (name === 'farmyard') {
    stageFarmyard(world);
    return SCREEN_PLAY;
  }
  if (name === 'kitchen') {
    stageKitchen(world);
    return SCREEN_PLAY;
  }
  if (name === 'escaped') {
    stageEscaped(world);
    return SCREEN_ESCAPED;
  }
  if (name === 'caught') {
    world.state.screen = SCREEN_CAUGHT;
    world.state.overReason = 'Farmer Bram caught up with Tilly!';
    world.state.distance = 640;
    world.state.score = 3210;
    world.state.corn = 9;
    world.state.lives = 0;
    world.state.stage = 1;
    world.state.best = 3210;
    world.state.bestDistance = 640;
    return SCREEN_CAUGHT;
  }
  world.state.screen = SCREEN_TITLE;
  world.state.best = 9840;
  world.state.bestDistance = 1120;
  return SCREEN_TITLE;
}
