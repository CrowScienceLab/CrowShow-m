export interface TouchPoint { x: number; y: number }

/** Two-finger intent is sampled once per frame, after both pointer positions update. */
export class TouchGesture {
  readonly points = new Map<number, TouchPoint>();
  start: { center: TouchPoint; distance: number } | null = null;
  pinching = false;
  blocked = false;
  down(id: number, point: TouchPoint) {
    this.points.set(id, point);
    if (this.points.size === 2 && !this.blocked) {
      this.start = this.measure();
      this.blocked = true;
    }
    return this.blocked;
  }
  move(id: number, point: TouchPoint) {
    if (this.points.has(id)) this.points.set(id, point);
  }
  measure() {
    const [a, b] = [...this.points.values()];
    if (!a || !b) return null;
    return { center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
  }
  sample() {
    const current = this.points.size === 2 ? this.measure() : null;
    if (!this.start || !current) return null;
    const ratio = current.distance / this.start.distance;
    if (Math.abs(ratio - 1) > 0.06) this.pinching = true;
    return { ...current, ratio, pinching: this.pinching,
      dx: current.center.x - this.start.center.x, dy: current.center.y - this.start.center.y };
  }
  up(id: number, cancelled = false) {
    const sample = this.sample();
    const direction = !cancelled && !this.pinching && this.points.size === 2 && sample
      && Math.abs(sample.dx) >= 60 && Math.abs(sample.dx) > Math.abs(sample.dy) * 1.5
      ? (sample.dx < 0 ? 1 : -1) : 0;
    const blocked = this.blocked;
    this.points.delete(id);
    if (this.points.size < 2) this.start = null;
    if (!this.points.size) { this.blocked = false; this.pinching = false; }
    return { blocked, direction };
  }
  reset() { this.points.clear(); this.start = null; this.blocked = false; this.pinching = false; }
}
