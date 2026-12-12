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
    bgMain: '#080B14',
    bgCard: '#111827',
    accentPrimary: '#8B5CF6',
    accentSecondary: '#3B82F6',
    accentGlow: 'rgba(139, 92, 246, 0.12)',
    previewSwatches: ['#080B14', '#111827', '#8B5CF6', '#3B82F6'],
    badgeClass: 'bg-violet-500/15 border-violet-500/40 text-violet-300',
  },
  {
    id: 'emerald',
    name: 'Изумрудная матрица',
    description:
      'Глубокий хвойно-обсидиановый фон с холодными изумрудными и бирюзовыми искрами.',
    cost: 350,
    bgMain: '#06110E',
    bgCard: '#0C1D18',
    accentPrimary: '#10B981',
    accentSecondary: '#14B8A6',
    accentGlow: 'rgba(16, 185, 129, 0.15)',
    previewSwatches: ['#06110E', '#0C1D18', '#10B981', '#14B8A6'],
    badgeClass: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
  },
  {
    id: 'parchment',
    name: 'Книжный пергамент',
    description:
      'Тёплый оттенок тёмного эспрессо и сепии с янтарными, золотыми и кремовыми тонами.',
    cost: 450,
    bgMain: '#14100D',
    bgCard: '#1F1915',
    accentPrimary: '#F59E0B',
    accentSecondary: '#D97706',
    accentGlow: 'rgba(245, 158, 11, 0.15)',
    previewSwatches: ['#14100D', '#1F1915', '#F59E0B', '#FDE68A'],
    badgeClass: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
  },
  {
    id: 'crimson',
    name: 'Багровый закат',
    description:
      'Насыщенный сливово-бордовый тон с рубиновыми и тёплыми закатными градиентами.',
    cost: 550,
    bgMain: '#130910',
    bgCard: '#1E1019',
    accentPrimary: '#F43F5E',
    accentSecondary: '#FB923C',
    accentGlow: 'rgba(244, 63, 94, 0.15)',
    previewSwatches: ['#130910', '#1E1019', '#F43F5E', '#FB923C'],
    badgeClass: 'bg-rose-500/15 border-rose-500/40 text-rose-300',
  },
  {
    id: 'cyberpunk',
    name: 'Неоновый киберпанк',
    description:
      'Полночный индиго с неоновым цианом и фуксией для максимального драйва на ЕГЭ.',
    cost: 700,
    bgMain: '#090718',
    bgCard: '#120E29',
    accentPrimary: '#06B6D4',
    accentSecondary: '#D946EF',
    accentGlow: 'rgba(217, 70, 239, 0.17)',
    previewSwatches: ['#090718', '#120E29', '#06B6D4', '#D946EF'],
    badgeClass: 'bg-fuchsia-500/15 border-fuchsia-500/40 text-fuchsia-300',
  },
 {
    id: 'light_parchment',
    name: 'Утренний пергамент',
    description:
      'Насыщенная бумажная палитра с плотным песочным фоном, карточками цвета слоновой кости и яркими акцентами кобальта и терракоты.',
    cost: 400,
    isLight: true,
    bgMain: '#E8DEC8',
    bgCard: '#FFFDF8',
    accentPrimary: '#2563EB',
    accentSecondary: '#EA580C',
    accentGlow: 'rgba(234, 88, 12, 0.14)',
    previewSwatches: ['#E8DEC8', '#FFFDF8', '#2563EB', '#EA580C'],
    badgeClass: 'bg-orange-500/15 border-orange-500/40 text-orange-700',
  },
    {
    id: 'light_nord',
    name: 'Скандинавский день',
    description:
      'Прохладная зимняя палитра с фоном морозного ледяного сланца, снежными карточками и акцентами северного фьорда и сапфира.',
    cost: 500,
    isLight: true,
    bgMain: '#DCE6F2',
    bgCard: '#F8FBFF',
    accentPrimary: '#0284C7',
    accentSecondary: '#6366F1',
    accentGlow: 'rgba(2, 132, 199, 0.14)',
    previewSwatches: ['#DCE6F2', '#F8FBFF', '#0284C7', '#6366F1'],
    badgeClass: 'bg-sky-500/15 border-sky-500/40 text-sky-700',
  },
      {
    id: 'winter_gala',
    name: 'Новогодний огонёк 🎄',
    description:
      'Праздничная атмосфера с разноцветной ёлочной гирляндой, хвойно-рубиновыми переливами, золотыми искрами и снегопадом.',
    cost: 1000,
    bgMain: '#07111F',
    bgCard: '#0D1C30',
    accentPrimary: '#F59E0B',
    accentSecondary: '#10B981',
    accentGlow: 'rgba(251, 191, 36, 0.22)',
    previewSwatches: ['#07111F', '#10B981', '#F43F5E', '#FBBF24'],
    badgeClass: 'bg-amber-400/20 border-amber-300/60 text-amber-200',
  },
];

export function getThemeById(id?: string | null): ThemeDefinition {
  return UI_THEMES.find((t) => t.id === id) ?? UI_THEMES[0];
}
