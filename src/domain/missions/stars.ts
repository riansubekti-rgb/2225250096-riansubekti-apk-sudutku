/** Bintang & pangkat Misi Dunia Nyata. Menyelesaikan misi selalu memberi minimal 1 bintang. */

export interface MissionResult {
  /** hubungan sudut benar pada tebakan pertama (merumuskan) */
  modelFirstTry: boolean;
  /** menghitung tanpa salah (menerapkan) dan menafsirkan dengan benar */
  flawless: boolean;
}

export function missionStars(r: MissionResult): 1 | 2 | 3 {
  return (1 + Number(r.modelFirstTry) + Number(r.flawless)) as 1 | 2 | 3;
}

export interface Rank {
  title: string;
  icon: string;
  min: number;
}

export const RANKS: readonly Rank[] = [
  { min: 0, icon: '🎒', title: 'Penjelajah Baru' },
  { min: 6, icon: '🧭', title: 'Pemburu Sudut' },
  { min: 15, icon: '🚀', title: 'Penjelajah Hebat' },
  { min: 25, icon: '🏅', title: 'Kapten Sudut' },
  { min: 36, icon: '👑', title: 'Legenda Sudut' },
];

export function rankOf(stars: number): { current: Rank; next: Rank | null } {
  const i = RANKS.reduce((best, r, k) => (stars >= r.min ? k : best), 0);
  return { current: RANKS[i]!, next: RANKS[i + 1] ?? null };
}
