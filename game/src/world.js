// Gobble Dash — the simulation: the turkey, Farmer Bram, the obstacles, the corn,
// the haystack hides and the ambushes. Pure state and stepping, no drawing, so the
// screenshot stager and the play-test can drive the exact same rules.
import {
  DAMAGE,
  ESCAPE_METRES,
  FARMER,
  GROUND_Y,
  OBSTACLES,
  PLAYER_X,
  PX_PER_METRE,
  SCORE,
  STAGES,
  STEP,
  TURKEY,
  mulberry32,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_AMBUSH = 'ambush';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1 << 0;
export const EVENT_CAUGHT = 1 << 1;
export const EVENT_ESCAPED = 1 << 2;
export const EVENT_STAGE = 1 << 3;
export const EVENT_SPOTTED = 1 << 4;
export const EVENT_CORN = 1 << 5;
export const EVENT_NEAR_MISS = 1 << 6;

/** Which stage a distance belongs to. */
export function stageAt(metres) {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (metres >= STAGES[i].fromMetres) return i;
  }
  return 0;
}

/** A fresh run: title screen values, three hearts, the farmer a fair way behind. */
export function freshState(seed = 1) {
  return {
    seed,
    random: mulberry32(seed),
    screen: SCREEN_TITLE,
    time: 0,
    runTime: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: DAMAGE.hearts,
    best: 0,
    bestDistance: 0,
    stage: 0,
    stageAnnounced: false,
    speed: STAGES[0].speed,
    spawnTimer: 1.2,
    ambushTimer: 14,
    player: {
      y: GROUND_Y - TURKEY.height,
      vy: 0,
      grounded: true,
      sliding: false,
      slideTimer: 0,
      dashTimer: 0,
      dashCooldown: 0,
      coyote: 0,
      buffer: 0,
      invulnerable: 0,
      hidden: false,
      runCycle: 0,
      squash: 0,
    },
    farmer: {
      state: FARMER_CHASE,
      gap: FARMER.startGap,
      searchTimer: 0,
      searchTarget: null,
      ambushTimer: 0,
      bob: 0,
      spottedFlash: 0,
    },
    obstacles: [],
    pickups: [],
    haystacks: [],
    particles: [],
    popups: [],
    leaves: [],
    banner: null,
    bannerTimer: 0,
    shake: 0,
    flash: 0,
    flashColor: '#ffffff',
    slowmo: 0,
    overReason: '',
    muted: false,
  };
}

export class World {
  constructor(seed = 1) {
    this.state = freshState(seed);
  }

  reset(seed = 1) {
    this.state = freshState(seed);
  }

  /** Start a run from the title screen. */
  startRun() {
    const seed = (Math.random() * 0xffffffff) >>> 0;
    const best = this.state.best;
    const bestDistance = this.state.bestDistance;
    const muted = this.state.muted;
    this.reset(seed);
    this.state.best = best;
    this.state.bestDistance = bestDistance;
    this.state.muted = muted;
    this.state.screen = SCREEN_PLAY;
    this.announceStage(0);
  }

  announceStage(index) {
    const s = this.state;
    s.stage = index;
    s.banner = { title: `STAGE ${index + 1} — ${STAGES[index].name}`, sub: STAGES[index].sub };
    s.bannerTimer = 2.4;
    s.stageAnnounced = true;
  }

  /** A stage's scrolling speed, plus the dash burst while it lasts. */
  worldSpeed() {
    const s = this.state;
    const base = STAGES[s.stage].speed;
    const dash = s.player.dashTimer > 0 ? TURKEY.dashBoost : 0;
    return base + dash;
  }

  // -- Spawning -------------------------------------------------------------
  spawnObstacle(kind, x) {
    const s = this.state;
    const def = OBSTACLES[kind];
    const obstacle = {
      kind,
      x,
      width: def.width,
      height: def.height,
      passed: false,
      nearMissed: false,
      flamePhase: s.random() * Math.PI * 2,
      flameOn: true,
      active: true,
    };
    if (kind === 'knife') {
      // Knives fly at head height: slide under them.
      obstacle.y = GROUND_Y - TURKEY.height - def.top + 18;
      obstacle.vx = -140;
    } else if (kind === 'beam') {
      obstacle.y = GROUND_Y - def.top;
    } else if (kind === 'oven') {
      obstacle.y = GROUND_Y - def.height;
    } else if (kind === 'puddle') {
      obstacle.y = GROUND_Y - def.height;
    } else {
      obstacle.y = GROUND_Y - def.height;
    }
    s.obstacles.push(obstacle);
    return obstacle;
  }

  spawnCorn(x, y) {
    this.state.pickups.push({ x, y, taken: false, bob: this.state.random() * Math.PI * 2 });
  }

  spawnHaystack(x) {
    const stack = { x, width: 92, height: 64, y: GROUND_Y - 64, searched: false };
    this.state.haystacks.push(stack);
    return stack;
  }

  spawnPattern() {
    const s = this.state;
    const stage = STAGES[s.stage];
    const roll = s.random();
    const kinds = stage.kinds;
    const kind = kinds[Math.floor(roll * kinds.length)];
    const x = 1020 + s.random() * 120;
    if (kind === 'corn') {
      // A little arc of corn, worth a jump or a slide to collect.
      const baseY = GROUND_Y - 120 - s.random() * 60;
      for (let i = 0; i < 4; i++) this.spawnCorn(x + i * 42, baseY - Math.abs(i - 1.5) * 18);
      return;
    }
    if (kind === 'haystack') {
      this.spawnHaystack(x);
      return;
    }
    if (kind === 'ambush') {
      // Farmer Bram leaps out of the barn door ahead: jump him or dash through.
      s.farmer.state = FARMER_AMBUSH;
      s.farmer.ambushTimer = FARMER.ambushWarning;
      s.obstacles.push({ kind: 'ambush', x, width: 56, height: 74, y: GROUND_Y - 74, passed: false, nearMissed: false, active: true, flameOn: false });
      return;
    }
    this.spawnObstacle(kind, x);
    // Kitchen ovens sometimes come in a pair, with a safe gap between the flames.
    if (kind === 'oven' && s.random() < 0.35) this.spawnObstacle('oven', x + 190);
  }

  // -- Helpers ---------------------------------------------------------------
  addPopup(x, y, text, color = '#fff3c4') {
    this.state.popups.push({ x, y, text, color, life: 1.1, max: 1.1 });
  }

  burstFeathers(x, y, count = 10) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      s.particles.push({
        kind: 'feather',
        x,
        y,
        vx: (s.random() - 0.5) * 260,
        vy: -60 - s.random() * 160,
        life: 0.9 + s.random() * 0.5,
        max: 1.4,
        size: 5 + s.random() * 5,
        spin: (s.random() - 0.5) * 9,
        angle: s.random() * Math.PI * 2,
      });
    }
  }

  burstDust(x, y, count = 6) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      s.particles.push({
        kind: 'dust',
        x: x + (s.random() - 0.5) * 20,
        y,
        vx: (s.random() - 0.5) * 90,
        vy: -20 - s.random() * 50,
        life: 0.5 + s.random() * 0.3,
        max: 0.8,
        size: 4 + s.random() * 6,
        spin: 0,
        angle: 0,
      });
    }
  }

  burstSparks(x, y, count = 12) {
    const s = this.state;
    for (let i = 0; i < count; i++) {
      s.particles.push({
        kind: 'spark',
        x,
        y,
        vx: (s.random() - 0.5) * 320,
        vy: -40 - s.random() * 220,
        life: 0.4 + s.random() * 0.3,
        max: 0.7,
        size: 3 + s.random() * 3,
        spin: 0,
        angle: 0,
      });
    }
  }

  playerBox() {
    const s = this.state;
    const p = s.player;
    const height = p.sliding ? TURKEY.slideHeight : TURKEY.height;
    return {
      x: PLAYER_X + 6,
      y: p.y + (TURKEY.height - height),
      width: TURKEY.width - 14,
      height,
    };
  }

  overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  /** The obstacle's hit box, shrunk a little so near misses feel fair. */
  obstacleBox(o) {
    if (o.kind === 'knife') return { x: o.x + 8, y: o.y + 4, width: o.width - 16, height: o.height - 8 };
    if (o.kind === 'oven') return { x: o.x + 6, y: o.y + 10, width: o.width - 12, height: o.height - 10 };
    if (o.kind === 'puddle') return { x: o.x + 6, y: o.y + 2, width: o.width - 12, height: o.height - 2 };
    return { x: o.x + 6, y: o.y + 4, width: o.width - 12, height: o.height - 4 };
  }

  loseHeart(reason) {
    const s = this.state;
    const p = s.player;
    if (p.invulnerable > 0) return EVENT_NONE;
    s.lives -= 1;
    p.invulnerable = DAMAGE.invulnerableSeconds;
    s.farmer.gap = Math.max(0, s.farmer.gap - FARMER.stumbleLoss);
    s.shake = 0.35;
    s.flash = 0.18;
    s.flashColor = '#ff5a3c';
    s.slowmo = 0.22;
    this.burstFeathers(PLAYER_X + 30, p.y + 20, 12);
    this.addPopup(PLAYER_X + 10, p.y - 30, 'OUCH!', '#ff8a70');
    if (s.lives <= 0) {
      this.endCaught(reason);
      return EVENT_HIT | EVENT_CAUGHT;
    }
    return EVENT_HIT;
  }

  endCaught(reason) {
    const s = this.state;
    s.screen = SCREEN_CAUGHT;
    s.overReason = reason;
    s.best = Math.max(s.best, s.score);
    s.bestDistance = Math.max(s.bestDistance, Math.floor(s.distance));
  }

  endEscaped() {
    const s = this.state;
    s.screen = SCREEN_ESCAPED;
    s.score += SCORE.stageClear;
    s.best = Math.max(s.best, s.score);
    s.bestDistance = Math.max(s.bestDistance, Math.floor(s.distance));
  }

  // -- The farmer -------------------------------------------------------------
  updateFarmer(dt, events) {
    const s = this.state;
    const f = s.farmer;
    const p = s.player;
    f.bob += dt * 9;
    if (f.spottedFlash > 0) f.spottedFlash -= dt;
    if (f.state === FARMER_SEARCH) {
      f.searchTimer -= dt;
      const target = f.searchTarget;
      if (target) {
        // He paces back and forth in front of the haystack, sniffing.
        const centre = target.x + target.width / 2;
        const dir = Math.sin(s.time * 1.6) > 0 ? 1 : -1;
        f.searchX = centre + dir * 46 - 28;
      }
      if (f.searchTimer <= 0) {
        // Gave up: the turkey slipped away, and he is further behind than before.
        f.state = FARMER_CHASE;
        f.gap = Math.min(FARMER.maxGap, f.gap + FARMER.hideReward);
        f.searchTarget = null;
        p.hidden = false;
        this.addPopup(PLAYER_X + 20, p.y - 34, 'HE GAVE UP! +' + FARMER.hideReward + 'm', '#b8f7a0');
        return EVENT_NONE;
      }
      return EVENT_NONE;
    }
    if (f.state === FARMER_AMBUSH) {
      f.ambushTimer -= dt;
      if (f.ambushTimer <= 0) {
        // The ambush farmer charges off-screen; the chase resumes behind.
        f.state = FARMER_CHASE;
        f.gap = Math.max(40, f.gap - 30);
      }
      return EVENT_NONE;
    }
    // Chase: a clean run slowly opens the gap; dashing opens it faster.
    // Hunger first: when the gap is gone, Bram has the turkey — before any gain.
    const hunger = s.stage * 2.2 * dt;
    f.gap = Math.max(0, f.gap - hunger);
    if (f.gap <= 0) {
      this.endCaught('Farmer Bram caught up with Tilly!');
      return EVENT_CAUGHT;
    }
    const cleanGain = FARMER.chaseGain * dt * (p.dashTimer > 0 ? 2.4 : 1);
    f.gap = Math.min(FARMER.maxGap, f.gap + cleanGain);
    // The later stages make him hungrier: he closes in a little on his own.
    return events;
  }

  /** Try to hide in a haystack the turkey is overlapping. */
  tryHide() {
    const s = this.state;
    const p = s.player;
    if (p.hidden || !p.grounded) return false;
    const box = this.playerBox();
    for (const stack of s.haystacks) {
      if (stack.searched) continue;
      if (this.overlaps(box, { x: stack.x, y: stack.y, width: stack.width, height: stack.height })) {
        p.hidden = true;
        p.sliding = false;
        s.farmer.state = FARMER_SEARCH;
        s.farmer.searchTimer = FARMER.searchSeconds;
        s.farmer.searchTarget = stack;
        stack.searched = true;
        this.addPopup(PLAYER_X + 10, p.y - 30, 'HIDING…', '#ffe9a8');
        return true;
      }
    }
    return false;
  }

  /** Leaving a hide while the farmer is still searching: he spots the turkey. */
  leaveHide(spotted) {
    const s = this.state;
    const p = s.player;
    if (!p.hidden) return EVENT_NONE;
    p.hidden = false;
    if (s.farmer.state !== FARMER_SEARCH) return EVENT_NONE;
    s.farmer.state = FARMER_CHASE;
    s.farmer.searchTarget = null;
    if (spotted) {
      s.farmer.gap = Math.max(0, s.farmer.gap - FARMER.spottedLoss);
      s.farmer.spottedFlash = 0.9;
      s.shake = 0.3;
      s.flash = 0.15;
      s.flashColor = '#ffd23c';
      this.addPopup(PLAYER_X + 10, p.y - 40, 'SPOTTED!', '#ffd23c');
      return EVENT_SPOTTED;
    }
    return EVENT_NONE;
  }

  // -- The step ----------------------------------------------------------------
  /**
   * Advance the world one fixed step. `move` is -1, 0 or 1 (unused: the turkey
   * auto-runs; kept for the autopilot's sake) and `actions` carries the frame's
   * input: { jump, slide, dash, hide }. Returns an event bitmask.
   */
  step(dt, actions = {}) {
    const s = this.state;
    s.time += dt;
    let events = EVENT_NONE;
    if (s.screen !== SCREEN_PLAY) return events;
    if (s.slowmo > 0) {
      s.slowmo -= dt;
      dt *= 0.45;
    }
    const p = s.player;
    const speed = this.worldSpeed();
    s.runTime += dt;

    // -- The turkey's vertical motion, with coyote time and a jump buffer. ----
    if (actions.jump) p.buffer = TURKEY.bufferSeconds;
    else if (p.buffer > 0) p.buffer -= dt;
    if (p.grounded) p.coyote = TURKEY.coyoteSeconds;
    else if (p.coyote > 0) p.coyote -= dt;
    if (p.hidden) {
      // Hidden in the haystack: leaving early is the player's choice.
      if (actions.jump || actions.dash) events |= this.leaveHide(true);
      p.vy = 0;
    } else if (p.buffer > 0 && p.coyote > 0) {
      p.vy = -TURKEY.jumpSpeed;
      p.grounded = false;
      p.coyote = 0;
      p.buffer = 0;
      p.squash = -0.18;
      this.burstDust(PLAYER_X + 30, GROUND_Y, 5);
      events |= 0;
    }
    if (!p.grounded) {
      // Hold jump to rise higher, release to cut the jump short.
      const gravity = actions.jumpHeld === false && p.vy < -240 ? TURKEY.gravity * 1.9 : TURKEY.gravity;
      p.vy += gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= GROUND_Y - TURKEY.height) {
        p.y = GROUND_Y - TURKEY.height;
        p.vy = 0;
        p.grounded = true;
        p.squash = 0.22;
        this.burstDust(PLAYER_X + 30, GROUND_Y, 4);
      }
    }
    if (p.squash !== 0) p.squash += (0 - p.squash) * Math.min(1, dt * 10);

    // -- Slide, dash and hide. -------------------------------------------------
    if (actions.slide && p.grounded && !p.hidden) {
      if (!p.sliding) {
        p.sliding = true;
        p.slideTimer = TURKEY.slideSeconds;
      }
    }
    if (p.sliding) {
      p.slideTimer -= dt;
      if (p.slideTimer <= 0 || !p.grounded) p.sliding = false;
    }
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (actions.dash && p.dashCooldown <= 0 && p.dashTimer <= 0 && !p.hidden) {
      p.dashTimer = TURKEY.dashSeconds;
      p.dashCooldown = TURKEY.dashCooldown;
      this.burstDust(PLAYER_X + 10, GROUND_Y, 8);
      events |= 0;
    }
    if (p.dashTimer > 0) p.dashTimer -= dt;
    if (p.invulnerable > 0) p.invulnerable -= dt;
    if (actions.hide && !p.hidden) this.tryHide();
    if (p.grounded && !p.hidden) p.runCycle += dt * (speed / 26);

    // -- The world scrolls; the turkey's distance and score grow with it. -----
    const metres = (speed * dt) / PX_PER_METRE;
    s.distance += metres;
    // Score keeps its fraction: rounding per step would round every step to 0.
    s.score += metres * SCORE.metre;
    const stageNow = stageAt(s.distance);
    if (stageNow !== s.stage) {
      s.score += SCORE.stageClear;
      this.announceStage(stageNow);
      events |= EVENT_STAGE;
    }

    // -- Spawning. -------------------------------------------------------------
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      this.spawnPattern();
      const span = STAGES[s.stage].spawnEvery;
      s.spawnTimer = span[0] + s.random() * (span[1] - span[0]);
    }

    // -- Move everything left, and drop what scrolled past. -------------------
    const dx = speed * dt;
    for (const o of s.obstacles) {
      o.x -= dx;
      if (o.kind === 'knife') o.x += o.vx * dt;
      if (o.kind === 'rollingpin') o.x -= 60 * dt;
      if (o.kind === 'oven') {
        // The oven's flame breathes: on for a beat, off for a beat.
        o.flamePhase += dt * 2.4;
        o.flameOn = Math.sin(o.flamePhase) > -0.25;
      }
      if (!o.passed && o.x + o.width < PLAYER_X) {
        o.passed = true;
        s.score += OBSTACLES[o.kind]?.points ?? 10;
      }
    }
    s.obstacles = s.obstacles.filter((o) => o.x + o.width > -80 && o.active);
    for (const c of s.pickups) {
      c.x -= dx;
      c.bob += dt * 5;
    }
    s.pickups = s.pickups.filter((c) => !c.taken && c.x > -40);
    for (const h of s.haystacks) h.x -= dx;
    s.haystacks = s.haystacks.filter((h) => h.x + h.width > -80);

    // -- Corn: eat it, open the gap a little. ---------------------------------
    const box = this.playerBox();
    for (const c of s.pickups) {
      if (c.taken) continue;
      const cob = { x: c.x - 12, y: c.y - 12 + Math.sin(c.bob) * 3, width: 24, height: 24 };
      if (!p.hidden && this.overlaps(box, cob)) {
        c.taken = true;
        s.corn += 1;
        s.score += SCORE.corn;
        s.farmer.gap = Math.min(FARMER.maxGap, s.farmer.gap + FARMER.cornReward);
        this.addPopup(c.x, c.y - 18, '+25', '#ffd23c');
        events |= EVENT_CORN;
      }
    }

    // -- Collisions. -----------------------------------------------------------
    if (!p.hidden) {
      for (const o of s.obstacles) {
        if (!o.active) continue;
        if (o.kind === 'oven' && !o.flameOn) {
          // A cold oven is just a box to jump: its flame is the danger.
          if (this.overlaps(box, this.obstacleBox(o))) events |= this.loseHeart('Tilly bumped into the oven!');
          continue;
        }
        if (o.kind === 'oven' && o.flameOn) {
          // The flame reaches above the oven: jumping clean over it is the way.
          const flame = { x: o.x + 14, y: o.y - 66, width: o.width - 28, height: 66 + o.height };
          if (this.overlaps(box, flame)) {
            events |= this.loseHeart('Tilly flew into the oven flames!');
            this.burstSparks(PLAYER_X + 30, p.y + 10, 10);
            break;
          }
          continue;
        }
        if (this.overlaps(box, this.obstacleBox(o))) {
          const what =
            o.kind === 'knife'
              ? 'A carving knife nicked Tilly!'
              : o.kind === 'ambush'
                ? 'Farmer Bram lunged out of the barn!'
                : o.kind === 'rollingpin'
                  ? 'A rolling pin tripped Tilly!'
                  : o.kind === 'pitchfork'
                    ? 'Tilly pricked herself on a pitchfork!'
                    : o.kind === 'puddle'
                      ? 'Tilly slipped in a muddy puddle!'
                      : 'Tilly crashed into the ' + o.kind + '!';
          events |= this.loseHeart(what);
          o.active = false;
          if (events & EVENT_CAUGHT) return events;
          break;
        }
        // Near miss: cleared it by a whisker, while alive and on the ground line.
        if (!o.nearMissed && o.passed && p.invulnerable <= 0) {
          const clearedBy = o.kind === 'beam' || o.kind === 'knife' ? box.y + box.height - (o.y + o.height) : box.y - (o.y + o.height);
          if (Math.abs(clearedBy) < 26) {
            o.nearMissed = true;
            s.score += SCORE.nearMiss;
            this.addPopup(PLAYER_X + 40, p.y - 24, 'CLOSE! +15', '#b8f7a0');
            events |= EVENT_NEAR_MISS;
          }
        }
      }
    }

    // -- The farmer. -----------------------------------------------------------
    events |= this.updateFarmer(dt, events);
    if (events & EVENT_CAUGHT) return events;

    // -- Escape: past the kitchen door, into the woods. ------------------------
    if (s.distance >= ESCAPE_METRES) {
      this.endEscaped();
      return events | EVENT_ESCAPED;
    }

    // -- Ambience and timers. --------------------------------------------------
    if (s.bannerTimer > 0) s.bannerTimer -= dt;
    if (s.shake > 0) s.shake -= dt;
    if (s.flash > 0) s.flash -= dt;
    if (s.random() < dt * 2.2) {
      s.leaves.push({
        x: 980,
        y: 40 + s.random() * 200,
        vx: -(40 + s.random() * 60),
        vy: 26 + s.random() * 30,
        size: 5 + s.random() * 6,
        spin: (s.random() - 0.5) * 4,
        angle: s.random() * Math.PI * 2,
        life: 9,
      });
    }
    for (const leaf of s.leaves) {
      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt + Math.sin(s.time * 2 + leaf.angle) * 12 * dt;
      leaf.angle += leaf.spin * dt;
      leaf.life -= dt;
    }
    s.leaves = s.leaves.filter((l) => l.life > 0 && l.x > -30);
    for (const pt of s.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.angle += pt.spin * dt;
      pt.life -= dt;
    }
    s.particles = s.particles.filter((pt) => pt.life > 0);
    for (const pop of s.popups) {
      pop.y -= 34 * dt;
      pop.life -= dt;
    }
    s.popups = s.popups.filter((pop) => pop.life > 0);
    return events;
  }
}
