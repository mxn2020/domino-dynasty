let ctx: AudioContext | null = null;

export function blip(muted: boolean): void {
  if (muted) {
    return;
  }
  const Context = window.AudioContext;
  if (!Context) {
    return;
  }
  if (!ctx) {
    ctx = new Context();
  }
  if (ctx.state === "suspended") {
    void ctx.resume();
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 196;
  gain.gain.setValueAtTime(0.04, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.06);
}
