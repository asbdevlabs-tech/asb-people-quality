// Deterministic seed helpers for mock data generation.
let _seed = 42;
export function seedReset(s = 42) { _seed = s; }
export function rnd(): number {
  _seed = (_seed * 9301 + 49297) % 233280;
  return _seed / 233280;
}
export function pick<T>(arr: readonly T[]): T { return arr[Math.floor(rnd() * arr.length)]!; }
export function rndInt(min: number, max: number): number {
  return Math.floor(rnd() * (max - min + 1)) + min;
}
export function maybe(prob: number): boolean { return rnd() < prob; }

export function dateNDaysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export function dateNDaysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

export function isoNow(): string { return new Date().toISOString(); }

export function isoMinutesAgo(m: number): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - m);
  return d.toISOString();
}

export function todayPlus(days: number, hour = 8, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}
