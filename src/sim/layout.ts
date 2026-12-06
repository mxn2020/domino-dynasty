export function slotX(index: number, count: number, shape: number, curveMilli: number): number {
  const amp = curveMilli / 1000;
  if (count <= 1 || amp === 0 || shape === 0) {
    return 0;
  }
  const t = index / (count - 1);
  const turns = shape === 2 ? 2 : 1;
  return Math.sin(t * Math.PI * turns) * amp;
}

export function slotYaw(index: number, count: number, shape: number, curveMilli: number): number {
  if (count < 2 || shape === 0 || curveMilli === 0) {
    return 0;
  }
  const prev = Math.max(0, index - 1);
  const next = Math.min(count - 1, index + 1);
  const dx = slotX(next, count, shape, curveMilli) - slotX(prev, count, shape, curveMilli);
  const span = Math.max(1, next - prev);
  return Math.atan2(dx, span) * 0.55;
}

export function chainSpan(count: number, shape: number, curveMilli: number): number {
  let max = 0;
  let index = 0;
  while (index < count) {
    const x = Math.abs(slotX(index, count, shape, curveMilli));
    if (x > max) {
      max = x;
    }
    index += 1;
  }
  return max;
}
