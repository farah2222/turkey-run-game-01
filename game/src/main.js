// Gobble Dash — the frame loop and the wiring: input into the world, the world
// into the renderer, sounds on the events the world reports, and the screens
// (title, play, paused, caught, escaped) with their transitions. A ?shot=
// query stages one fixed scene instead of playing, for the screenshots.
import { SoundBank } from './audio.js';
import { STEP, VIEW } from './config.js';
import { Input } from './input.js';
import { render } from './render.js';
import { applyShot, isShotName } from './shots.js';
import {
  EVENT_CAUGHT,
  EVENT_CORN,
  EVENT_ESCAPED,
  EVENT_HIT,
  EVENT_NEAR_MISS,
  EVENT_SPOTTED,
  EVENT_STAGE,
  SCREEN_CAUGHT,
  SCREEN_ESCAPED,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  World,
} from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const input = new Input(canvas);
const audio = new SoundBank();
const world = new World(1);
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotMode = isShotName(shotName);
if (shotMode) applyShot(world, shotName);

let accumulator = 0;
let lastTime = performance.now();
let paused = false;
let announced = '';

function setStatus(text) {
  if (text !== announced) {
    announced = text;
    status.textContent = text;
  }
}

/** The sounds for one step's events. */
function playEvents(events) {
  if (events & EVENT_HIT) audio.hit();
  if (events & EVENT_CORN) audio.pickup();
  if (events & EVENT_NEAR_MISS) audio.nearMiss();
  if (events & EVENT_SPOTTED) audio.alarm();
  if (events & EVENT_STAGE) audio.stageClear();
  if (events & EVENT_ESCAPED) {
    audio.escapeFanfare();
    audio.stopMusic();
  }
  if (events & EVENT_CAUGHT) {
    audio.caughtSting();
    audio.stopMusic();
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  const s = world.state;

  if (input.mutePressed) {
    audio.ensure();
    s.muted = audio.toggleMute();
  }

  if (!shotMode) {
    if (s.screen === SCREEN_TITLE) {
      s.time += elapsed;
      if (input.startPressed) {
        audio.ensure();
        audio.gobble();
        audio.startMusic();
        world.startRun();
        setStatus('Tilly is running! Jump the fences, dodge the oven.');
      }
    } else if (s.screen === SCREEN_PLAY) {
      if (input.pausePressed) {
        s.screen = SCREEN_PAUSED;
        paused = true;
        audio.stopMusic();
      } else {
        const actions = {
          jump: input.jumpPressed,
          jumpHeld: input.jumpHeld,
          slide: input.slideHeld,
          dash: input.wasPressed('ShiftLeft', 'ShiftRight', 'KeyX'),
          hide: input.slideHeld,
        };
        if (actions.dash) audio.dash();
        if (actions.jump) audio.jump();
        if (actions.slide && s.player.grounded) audio.slide();
        accumulator += elapsed;
        let guard = 0;
        while (accumulator >= STEP && guard < 5) {
          const events = world.step(STEP, actions);
          playEvents(events);
          accumulator -= STEP;
          guard++;
          actions.jump = false;
          actions.dash = false;
          if (s.screen !== SCREEN_PLAY) break;
        }
        if (s.farmer.gap < 70) setStatus('The farmer is right behind Tilly!');
        else if (s.player.hidden) setStatus('Tilly is hiding in the haystack.');
        else setStatus('Tilly is running, ' + Math.floor(s.distance) + ' metres, score ' + Math.floor(s.score) + '.');
      }
    } else if (s.screen === SCREEN_PAUSED) {
      if (input.pausePressed || input.startPressed) {
        s.screen = SCREEN_PLAY;
        paused = false;
        audio.startMusic();
      }
    } else if (s.screen === SCREEN_CAUGHT || s.screen === SCREEN_ESCAPED) {
      s.time += elapsed;
      if (input.restartPressed || input.clicks.length > 0) {
        audio.ensure();
        audio.gobble();
        audio.startMusic();
        world.startRun();
        setStatus('Tilly is running again!');
      }
    }
  } else {
    // A staged shot: the scene is fixed, the clock still ticks for the blink.
    s.time += elapsed;
  }

  render(ctx, s);
  input.endFrame();
  void paused;
}

requestAnimationFrame(frame);

// A handle for play-tests: state, the world, and the sound bank.
window.__gobble = {
  state() {
    const s = world.state;
    return {
      screen: s.screen,
      score: Math.floor(s.score),
      distance: Math.floor(s.distance),
      lives: s.lives,
      corn: s.corn,
      stage: s.stage,
      farmerGap: Math.round(s.farmer.gap),
      farmerState: s.farmer.state,
      hidden: s.player.hidden,
      obstacles: s.obstacles.length,
      best: s.best,
    };
  },
  game: world,
  audio,
};
