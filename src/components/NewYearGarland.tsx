import React from 'react';

interface NewYearGarlandProps {
  visible: boolean;
}

const BULB_COLORS = [
  { fill: '#FBBF24', glow: 'rgba(251, 191, 36, 0.95)' }, // Тёплое золото
  { fill: '#F43F5E', glow: 'rgba(244, 63, 94, 0.95)' },  // Рубиновый красный
  { fill: '#10B981', glow: 'rgba(16, 185, 129, 0.95)' }, // Хвойный изумруд
  { fill: '#38BDF8', glow: 'rgba(56, 189, 248, 0.95)' }, // Морозный голубой
  { fill: '#F97316', glow: 'rgba(249, 115, 22, 0.95)' }, // Мандариновый оранжевый
];

export const NewYearGarland: React.FC<NewYearGarlandProps> = ({ visible }) => {
  if (!visible) return null;

  // 28 лампочек вдоль волнообразного провода
  const bulbs = Array.from({ length: 28 }, (_, i) => {
    const x = 18 + i * 35;
    // Плавная волна провода (синусоида)
    const y = 13 + Math.sin(i * 0.85) * 6;
    const color = BULB_COLORS[i % BULB_COLORS.length];
    const delay = `${(i % 5) * 0.45}s`;
    return { x, y, color, delay, key: i };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-40 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 1000 38"
        preserveAspectRatio="none"
        className="w-full h-9 sm:h-10 block"
      >
        {/* Тёмно-хвойный провод гирлянды */}
        <path
          d="M 0 10 Q 90 22, 180 12 T 360 12 T 540 12 T 720 12 T 900 12 T 1000 10"
          fill="none"
          stroke="#064E3B"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 0 10 Q 90 22, 180 12 T 360 12 T 540 12 T 720 12 T 900 12 T 1000 10"
          fill="none"
          stroke="rgba(253, 230, 138, 0.25)"
          strokeWidth="0.8"
        />

        {/* Огоньки с цоколями */}
        {bulbs.map((b) => (
          <g key={b.key} transform={`translate(${b.x}, ${b.y})`}>
            {/* Маленький золотистый цоколь */}
            <rect
              x="-2.5"
              y="-2"
              width="5"
              height="4"
              rx="1"
              fill="#1E293B"
              stroke="#94A3B8"
              strokeWidth="0.5"
            />
            {/* Светящаяся капля-лампочка */}
            <ellipse
              cx="0"
              cy="6.5"
              rx="4.2"
              ry="6.2"
              fill={b.color.fill}
              className="mogni-garland-bulb"
              style={{
                animationDelay: b.delay,
                filter: `drop-shadow(0 0 6px ${b.color.glow})`,
              }}
            />
            {/* Блик на стекле лампочки */}
            <ellipse
              cx="-1.3"
              cy="4.8"
              rx="1.1"
              ry="2.2"
              fill="rgba(255, 255, 255, 0.7)"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};
