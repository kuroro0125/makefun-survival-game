// campProps.js — EMBERFALL's growing camp: propsFor turns the camp's real
// state (structures built, fuel in the pack, days survived) into a list of
// visible props around the cabin — a woodpile that grows with your stores,
// crates, a sled, hanging pelts, path stones — and drawCampProps paints
// them, so the home clearing visibly fattens as the run succeeds.
export function propsFor(state) {
  const props = [];
  const fuel = (state.inventory?.firewood || 0) + (state.inventory?.branch || 0);
  props.push({ kind: 'woodpile', level: Math.min(4, 1 + Math.floor(fuel / 5)) });
  const built = (state.structures || []).length;
  if (built >= 1) props.push({ kind: 'pathstones', level: Math.min(3, built) });
  if (built >= 2) props.push({ kind: 'crates', level: Math.min(3, built - 1) });
  if (built >= 3) props.push({ kind: 'sled', level: 1 });
  if (built >= 4) props.push({ kind: 'peltline', level: Math.min(3, built - 3) });
  if ((state.day || 1) >= 7) props.push({ kind: 'snowkeeper', level: 1 });
  return props;
}

export function drawCampProps(ctx, state, camera) {
  const cx = state.world.cabin.x, cy = state.world.cabin.y;
  for (const prop of propsFor(state)) {
    if (prop.kind === 'woodpile') {
      const x = camera.toScreenX(cx - 130), y = camera.toScreenY(cy + 44);
      for (let row = 0; row < prop.level; row++) for (let i = 0; i < 4 - row; i++) {
        ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x + i * 16 + row * 8, y - row * 9, 14, 7);
        ctx.fillStyle = '#c9a06a'; ctx.fillRect(x + i * 16 + row * 8 + 11, y - row * 9, 3, 7);
      }
    } else if (prop.kind === 'pathstones') {
      ctx.fillStyle = 'rgba(130,138,150,0.8)';
      for (let i = 0; i < prop.level + 2; i++) {
        const x = camera.toScreenX(cx + 20 + i * 26), y = camera.toScreenY(cy + 66 + (i % 2) * 7);
        ctx.beginPath(); ctx.ellipse(x, y, 9, 4, 0, 0, 7); ctx.fill();
      }
    } else if (prop.kind === 'crates') {
      const x = camera.toScreenX(cx + 108), y = camera.toScreenY(cy + 52);
      for (let i = 0; i < prop.level; i++) { ctx.fillStyle = '#7a5230'; ctx.fillRect(x + (i % 2) * 20, y - Math.floor(i / 2) * 18, 18, 16); ctx.strokeStyle = '#54381f'; ctx.strokeRect(x + (i % 2) * 20 + 0.5, y - Math.floor(i / 2) * 18 + 0.5, 17, 15); }
    } else if (prop.kind === 'sled') {
      const x = camera.toScreenX(cx - 150), y = camera.toScreenY(cy - 6);
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x, y, 52, 5); ctx.fillRect(x + 4, y - 9, 5, 9); ctx.fillRect(x + 42, y - 9, 5, 9); ctx.fillRect(x + 10, y - 17, 30, 9);
    } else if (prop.kind === 'peltline') {
      const x = camera.toScreenX(cx - 40), y = camera.toScreenY(cy + 84);
      ctx.strokeStyle = '#54381f'; ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.lineTo(x + 70, y - 22); ctx.stroke();
      ctx.fillStyle = '#9a7a52';
      for (let i = 0; i < prop.level + 1; i++) ctx.fillRect(x + 8 + i * 20, y - 22, 13, 17);
    } else if (prop.kind === 'snowkeeper') {
      const x = camera.toScreenX(cx + 150), y = camera.toScreenY(cy - 20);
      ctx.fillStyle = '#eef4fa';
      ctx.beginPath(); ctx.arc(x, y + 8, 11, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 6, 8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(x, y - 17, 5.5, 0, 7); ctx.fill();
      ctx.fillStyle = '#e07a2b'; ctx.fillRect(x - 1, y - 18, 5, 2);
    }
  }
}
