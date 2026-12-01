// camera.js — EMBERFALL's camera: a world-pixel rectangle that eases
// toward the keeper (lerp smoothing, never a hard snap except the first
// placement), clamped to the valley, with a small decaying shake when the
// keeper is hurt. It exposes the toScreenX/toScreenY pair the renderers
// use to place every tile, node, structure and actor.
import { NUMBERS } from '../data/numbers.js';

export function createCamera() {
  return {
    x: 0, y: 0, w: NUMBERS.viewW, h: NUMBERS.viewH,
    shakeT: 0, shakeMag: 0, placed: false,
    shake(mag = 7) { this.shakeMag = Math.max(this.shakeMag, mag); this.shakeT = 0.32; },
    follow(state, dt = 1 / 60) {
      const worldPxW = state.world.w * NUMBERS.tile;
      const worldPxH = state.world.h * NUMBERS.tile;
      // M9: velocity-based lookahead — the view leans ~70px toward the
      // keeper's facing/move direction, lerped so it breathes rather
      // than snaps; the world clamp below still wins at the edges.
      const p = state.player;
      const dir = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p?.facing] || [0, 0];
      const want = p?.moving ? 70 : 26;
      this._laX = ((this._laX || 0) + (dir[0] * want - (this._laX || 0)) * Math.min(1, dt * 3.2));
      this._laY = ((this._laY || 0) + (dir[1] * want - (this._laY || 0)) * Math.min(1, dt * 3.2));
      const tx = Math.max(0, Math.min(Math.max(0, worldPxW - this.w), state.player.x + (this.biasX || 0) + this._laX - this.w / 2));
      const ty = Math.max(0, Math.min(Math.max(0, worldPxH - this.h), state.player.y + this._laY - this.h / 2));
      if (!this.placed) { this.x = tx; this.y = ty; this.placed = true; }
      else {
        const k = Math.min(1, dt * 7); // smooth chase, settles in ~0.4s
        this.x += (tx - this.x) * k;
        this.y += (ty - this.y) * k;
        if (Math.abs(tx - this.x) < 0.6) this.x = tx;
        if (Math.abs(ty - this.y) < 0.6) this.y = ty;
      }
      // Hurt shake: triggered from the player's lastHurtT edge.
      const hurtT = state.player?.lastHurtT ?? -9;
      if (hurtT !== this._lastHurtT) { this._lastHurtT = hurtT; if (hurtT > 0) this.shake(7); }
      if (this.shakeT > 0) {
        this.shakeT -= dt;
        const m = this.shakeMag * Math.max(0, this.shakeT / 0.32);
        this._ox = (Math.random() * 2 - 1) * m;
        this._oy = (Math.random() * 2 - 1) * m;
        if (this.shakeT <= 0) { this.shakeMag = 0; this._ox = 0; this._oy = 0; }
      }
    },
    toScreenX(wx) { return Math.round(wx - this.x + (this._ox || 0)); },
    toScreenY(wy) { return Math.round(wy - this.y + (this._oy || 0)); },
  };
}
