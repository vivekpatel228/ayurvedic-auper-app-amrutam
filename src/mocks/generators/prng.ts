/**
 * Seeded Pseudo-Random Number Generator (Mulberry32)
 * Ensures 100% deterministic datasets across 5,000 doctors, 20,000 products, and 10,000 health records.
 */

export class PRNG {
  private seed: number;

  constructor(seed = 123456789) {
    this.seed = seed;
  }

  public next(): number {
    let t = (this.seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  public nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  public choice<T>(array: readonly T[] | T[]): T {
    const index = this.nextInt(0, array.length - 1);
    return array[index];
  }

  public sample<T>(array: readonly T[] | T[], count: number): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  }

  public boolean(probability = 0.5): boolean {
    return this.next() < probability;
  }
}
