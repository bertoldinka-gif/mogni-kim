export type ThemeId =
  | 'default'
  | 'emerald'
  | 'parchment'
  | 'crimson'
  | 'cyberpunk'
  | 'light_parchment'
  | 'light_nord'
  |'winter_gala';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
  cost: number;
  isLight?: boolean;
  bgMain: string;
  bgCard: string;
  bgGradient: string;
  accentPrimary: string;
  accentSecondary: string;
  accentGlow: string;
  previewSwatches: [string, string, string, string];
  badgeClass: string;
}

export const DEFAULT_THEME_ID: ThemeId = 'default';

export const UI_THEMES: ThemeDefinition[] = [
  {
    id: 'default',
    name: 'Ночной графит',
    description:
      'Классический глубокий сланец с фиолетово-синими акцентами и мягким контрастом.',
    cost: 0,
    bgMain: '#0B1020',
    bgCard: '#141C33',
    bgGradient: 'radial-gradient(circle at 20% 0%, #1E1B4B 0%, #0B1020 55%, #070B14 100%)',
    accentPrimary: '#8B5CF6',
    accentSecondary: '#3B82F6',
    accentGlow: 'rgba(139, 92, 246, 0.22)',
    previewSwatches: ['#0B1020', '#1E1B4B', '#8B5CF6', '#3B82F6'],
    badgeClass: 'bg-violet-500/15 border-violet-500/40 text-violet-300',
  },
  {
    id: 'emerald',
    name: 'Изумрудный лес',
    description:
      'Сочный малахитово-хвойный фон с глубоким изумрудным свечением и бирюзовыми искрами.',
    cost: 350,
    bgMain: '#07241C',
    bgCard: '#0E382C',
    bgGradient: 'radial-gradient(circle at 80% 10%, #065F46 0%, #07241C 50%, #041510 100%)',
    accentPrimary: '#10B981',
    accentSecondary: '#2DD4BF',
    accentGlow: 'rgba(16, 185, 129, 0.28)',
    previewSwatches: ['#07241C', '#065F46', '#10B981', '#2DD4BF'],
    badgeClass: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
  },
  {
    id: 'parchment',
    name: 'Янтарный фолиант',
    description:
      'Тёплый коньячно-медный оттенок старинной библиотеки с золотыми и карамельными акцентами.',
    cost: 450,
    bgMain: '#26180E',
    bgCard: '#382416',
    bgGradient: 'radial-gradient(circle at 25% 10%, #78350F 0%, #26180E 55%, #170E08 100%)',
    accentPrimary: '#F59E0B',
    accentSecondary: '#FBBF24',
    accentGlow: 'rgba(245, 158, 11, 0.28)',
    previewSwatches: ['#26180E', '#78350F', '#F59E0B', '#FDE68A'],
    badgeClass: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
  },
  {
    id: 'crimson',
    name: 'Багровый закат',
    description:
      'Насыщенный винно-рубиновый фон с гранатовыми переливами и тёплыми закатными отблесками.',
    cost: 550,
    bgMain: '#260B18',
    bgCard: '#3A1225',
    bgGradient: 'radial-gradient(circle at 75% 5%, #881337 0%, #260B18 52%, #16060E 100%)',
    accentPrimary: '#F43F5E',
    accentSecondary: '#FB923C',
    accentGlow: 'rgba(244, 63, 94, 0.28)',
    previewSwatches: ['#260B18', '#881337', '#F43F5E', '#FB923C'],
    badgeClass: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
  },
  {
    id: 'cyberpunk',
    name: 'Неоновый киберпанк',
    description:
      'Яркий фиолетово-ультрамариновый космос с неоновым цианом и электрической фуксией.',
    cost: 700,
    bgMain: '#140B33',
    bgCard: '#20124D',
    bgGradient: 'linear-gradient(135deg, #1E1B4B 0%, #3B0764 50%, #0F172A 100%)',
    accentPrimary: '#06B6D4',
    accentSecondary: '#E879F9',
    accentGlow: 'rgba(232, 121, 249, 0.3)',
    previewSwatches: ['#140B33', '#3B0764', '#06B6D4', '#E879F9'],
    badgeClass: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200',
  },
  {
    id: 'light_parchment',
    name: 'Утренний пергамент',
    description:
      'Светлая бумажная палитра с тёплым кремовым фоном, карточками цвета слоновой кости и акцентами кобальта и терракоты.',
    cost: 400,
    isLight: true,
    bgMain: '#EFE5D1',
    bgCard: '#FFFDF8',
    bgGradient: 'linear-gradient(180deg, #F5EEDB 0%, #E7D9BE 100%)',
    accentPrimary: '#2563EB',
    accentSecondary: '#EA580C',
    accentGlow: 'rgba(234, 88, 12, 0.16)',
    previewSwatches: ['#EFE5D1', '#FFFDF8', '#2563EB', '#EA580C'],
    badgeClass: 'bg-orange-500/15 border-orange-500/40 text-orange-700',
  },
  {
    id: 'light_nord',
    name: 'Скандинавский день',
    description:
      'Прохладная светлая палитра с небесно-ледяным фоном, снежными карточками и сапфировыми акцентами.',
    cost: 500,
    isLight: true,
    bgMain: '#DCE8F5',
    bgCard: '#F8FBFF',
    bgGradient: 'linear-gradient(180deg, #E6F0FA 0%, #D0E0F2 100%)',
    accentPrimary: '#0284C7',
    accentSecondary: '#6366F1',
    accentGlow: 'rgba(2, 132, 199, 0.16)',
    previewSwatches: ['#DCE8F5', '#F8FBFF', '#0284C7', '#6366F1'],
    badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-700',
  },
  {
    id: 'winter_gala',
    name: 'Новогодний огонёк 🎄',
    description:
      'Праздничный полуночно-сапфировый бархат с хвойными переливами, золотыми искрами и ёлочной гирляндой.',
    cost: 1000,
    bgMain: '#0B1D3A',
    bgCard: '#132C54',
    bgGradient: 'radial-gradient(circle at 50% 0%, #1E3A8A 0%, #0B1D3A 55%, #071326 100%)',
    accentPrimary: '#F59E0B',
    accentSecondary: '#10B981',
    accentGlow: 'rgba(251, 191, 36, 0.28)',
    previewSwatches: ['#0B1D3A', '#1E3A8A', '#F43F5E', '#FBBF24'],
    badgeClass: 'bg-amber-400/20 border-amber-300/60 text-amber-200',
  },
];

export function getThemeById(id?: string | null): ThemeDefinition {
  return UI_THEMES.find((t) => t.id === id) ?? UI_THEMES[0];
}
