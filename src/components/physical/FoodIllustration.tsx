import React, { useId } from 'react';
import { inferFoodCategoryFromName, inferFoodIllustrationKey } from '../../lib/nutrition/nutritionMetrics.ts';

interface FoodIllustrationProps {
  foodName: string;
  category?: string;
  illustrationKey?: string;
  size?: 'sm' | 'md' | 'lg';
  showGroupBadge?: boolean;
  className?: string;
}

interface GroupTheme {
  bgLight: string;
  bgDark: string;
  borderLight: string;
  borderDark: string;
  ringColor: string;
  accentColor: string;
}

const GROUP_THEMES: Record<string, GroupTheme> = {
  protein: {
    bgLight: '#FEE2E2',
    bgDark: '#2A1619',
    borderLight: '#FCA5A5',
    borderDark: '#5C242B',
    ringColor: '#DC2626',
    accentColor: '#EF4444',
  },
  dairy: {
    bgLight: '#E0F2FE',
    bgDark: '#132436',
    borderLight: '#7DD3FC',
    borderDark: '#254C73',
    ringColor: '#0284C7',
    accentColor: '#38BDF8',
  },
  carbs: {
    bgLight: '#FEF3C7',
    bgDark: '#2B2111',
    borderLight: '#FCD34D',
    borderDark: '#5E451D',
    ringColor: '#D97706',
    accentColor: '#F59E0B',
  },
  fruit: {
    bgLight: '#FCE7F3',
    bgDark: '#2A1624',
    borderLight: '#F9A8D4',
    borderDark: '#5E244E',
    ringColor: '#DB2777',
    accentColor: '#EC4899',
  },
  vegetable: {
    bgLight: '#DCFCE7',
    bgDark: '#12281D',
    borderLight: '#86EFAC',
    borderDark: '#22593C',
    ringColor: '#16A34A',
    accentColor: '#22C55E',
  },
  fats: {
    bgLight: '#ECFCCB',
    bgDark: '#1E2912',
    borderLight: '#BEF264',
    borderDark: '#415A1E',
    ringColor: '#65A30D',
    accentColor: '#84CC16',
  },
  legumes: {
    bgLight: '#FFEDD5',
    bgDark: '#2B1D12',
    borderLight: '#FDBA74',
    borderDark: '#5F3B1D',
    ringColor: '#EA580C',
    accentColor: '#F97316',
  },
  dishes: {
    bgLight: '#CCFBF1',
    bgDark: '#102725',
    borderLight: '#5EEAD4',
    borderDark: '#215551',
    ringColor: '#0F766E',
    accentColor: '#14B8A6',
  },
  drinks: {
    bgLight: '#DBEAFE',
    bgDark: '#121F36',
    borderLight: '#93C5FD',
    borderDark: '#264473',
    ringColor: '#2563EB',
    accentColor: '#60A5FA',
  },
  snacks: {
    bgLight: '#F3E8FF',
    bgDark: '#231732',
    borderLight: '#D8B4FE',
    borderDark: '#4B2A6B',
    ringColor: '#7C3AED',
    accentColor: '#A78BFA',
  },
  custom: {
    bgLight: '#F2F0EB',
    bgDark: '#202024',
    borderLight: '#E4E2DC',
    borderDark: '#3F3F46',
    ringColor: '#0D7A5F',
    accentColor: '#2CC295',
  },
};

function renderSpecificFoodVector(key: string) {
  switch (key) {
    case 'chicken':
    case 'turkey':
      return (
        <g>
          <path
            d="M14 29c-2-10 7-19 20-18 10 1 16 8 15 16-1 9-10 15-21 15-8 0-13-5-14-13Z"
            fill="#F6D59E"
            stroke="#9A5B25"
            strokeWidth="2"
          />
          <path
            d="M18 24c4-7 13-11 23-8"
            stroke="#FFF4DF"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />
          <path d="M20 24l12-6M23 30l15-7M27 36l13-6" stroke="#854D0E" strokeWidth="2.1" strokeLinecap="round" opacity="0.72" />
          <circle cx="24" cy="20" r="1.4" fill="#15803D" />
          <circle cx="38" cy="25" r="1.4" fill="#15803D" />
          <circle cx="31" cy="33" r="1.2" fill="#15803D" />
        </g>
      );
    case 'egg':
      return (
        <g>
          <path
            d="M13 31c-2-9 5-19 16-19 11 0 21 7 21 16 0 10-8 15-19 15-10 0-16-4-18-12Z"
            fill="#FFFDF7"
            stroke="#CBD5E1"
            strokeWidth="2"
          />
          <path d="M16 34c2 4 8 6 15 6" stroke="#E2E8F0" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <circle cx="31" cy="28" r="8.8" fill="#F59E0B" stroke="#D97706" strokeWidth="1.6" />
          <circle cx="28.3" cy="25.2" r="2.6" fill="#FEF3C7" opacity="0.92" />
          <circle cx="34.2" cy="30.5" r="1.1" fill="#B45309" opacity="0.35" />
        </g>
      );
    case 'egg_whites':
      return (
        <g>
          <path d="M12 29h40c-1 10-9 16-20 16s-19-6-20-16Z" fill="#0F766E" stroke="#0B4F4A" strokeWidth="1.8" />
          <ellipse cx="32" cy="28" rx="18" ry="5.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M23 27c5 2 13 2 18 0" stroke="#94A3B8" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'salmon':
      return (
        <g>
          <path
            d="M12 24c4-7 15-12 29-10 7 1 11 5 11 11 0 11-9 17-22 18-10 0-19-7-18-19Z"
            fill="#FB7185"
            stroke="#BE123C"
            strokeWidth="1.8"
          />
          <path d="M20 19c4 7 6 14 5 22M29 15c4 8 6 15 5 25M38 15c4 7 5 14 4 23" stroke="#FFE4E6" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M14 34c7 4 21 5 33-2" stroke="#9F1239" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
        </g>
      );
    case 'tuna':
      return (
        <g>
          <rect x="14" y="21" width="36" height="19" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
          <ellipse cx="32" cy="22" rx="18" ry="6" fill="#F4A29E" stroke="#9F1239" strokeWidth="1.5" />
          <path d="M22 22c3-1 6-1 9 0m4 0c3-1 5-1 8 0" stroke="#FFE4E6" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'beef':
    case 'pork':
      return (
        <g>
          <path
            d="M12 28c0-9 8-15 21-15 11 0 19 4 19 13 0 10-8 18-19 18-13 0-21-6-21-16Z"
            fill={key === 'pork' ? '#E8A598' : '#B91C1C'}
            stroke={key === 'pork' ? '#9A3412' : '#7F1D1D'}
            strokeWidth="2"
          />
          <path
            d="M18 27c5-4 13-3 19-8M23 36c6-3 14-3 21-7"
            stroke="#FECACA"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    case 'shrimp':
      return (
        <g>
          <path
            d="M39 16c-12-2-22 6-22 16 0 7 5 11 11 11 4 0 7-2 7-5 0-3-3-5-6-5-3 0-4 2-4 2"
            fill="none"
            stroke="#FB7185"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M39 16c-12-2-22 6-22 16 0 7 5 11 11 11"
            fill="none"
            stroke="#E11D48"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M40 16l8-3-3 7" fill="#FB7185" stroke="#BE123C" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="24" cy="24" r="1.4" fill="#FFE4E6" />
        </g>
      );
    case 'tofu':
      return (
        <g>
          <rect x="15" y="21" width="17" height="17" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <rect x="30" y="15" width="18" height="18" rx="3" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.8" />
          <rect x="27" y="29" width="18" height="17" rx="3" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
          <circle cx="36" cy="22" r="1.2" fill="#92400E" />
          <circle cx="41" cy="25" r="1.2" fill="#92400E" />
        </g>
      );
    case 'whey':
      return (
        <g>
          <rect x="21" y="18" width="22" height="30" rx="5" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <rect x="20" y="13" width="24" height="6" rx="2" fill="#0F766E" />
          <rect x="25" y="9" width="8" height="4" rx="1" fill="#14B8A6" />
          <path d="M27 28h10M29 34h6" stroke="#68B8A7" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    case 'yogurt':
    case 'cottage_cheese':
      return (
        <g>
          <path d="M13 28h38c-1 11-9 18-19 18s-18-7-19-18Z" fill="#0284C7" stroke="#0369A1" strokeWidth="1.8" />
          <ellipse cx="32" cy="27" rx="19" ry="6" fill="#F8FAFC" stroke="#BAE6FD" strokeWidth="1.8" />
          <path d="M22 26c4-3 15-3 20 0" stroke="#93C5FD" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="29" cy="25" r="2.2" fill={key === 'yogurt' ? '#2563EB' : '#16A34A'} />
          <circle cx="35" cy="26" r="2" fill={key === 'yogurt' ? '#DB2777' : '#22C55E'} />
        </g>
      );
    case 'cheese':
      return (
        <g>
          <path d="M13 38L28 16l23 11v14H13Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="26" cy="31" r="2.6" fill="#EAB308" />
          <circle cx="37" cy="34" r="3" fill="#EAB308" />
          <circle cx="35" cy="25" r="2" fill="#CA8A04" opacity="0.55" />
        </g>
      );
    case 'milk':
    case 'almond_milk':
      return (
        <g>
          <path d="M22 14h20l-2 32H24l-2-32Z" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          <path d="M23.2 24h17.6l-1.3 20.5H24.5L23.2 24Z" fill="#FFFFFF" />
          <ellipse cx="32" cy="14" rx="10" ry="2.5" fill="#BAE6FD" stroke="#0284C7" strokeWidth="1.6" />
          {key === 'almond_milk' && (
            <ellipse cx="32" cy="34" rx="4.5" ry="6.5" transform="rotate(-25 32 34)" fill="#B45309" />
          )}
        </g>
      );
    case 'oats':
      return (
        <g>
          <path d="M13 29h38c-2 11-9 17-19 17s-17-6-19-17Z" fill="#92400E" stroke="#78350F" strokeWidth="1.8" />
          <ellipse cx="32" cy="28" rx="18.5" ry="6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.6" />
          <ellipse cx="26" cy="27" rx="3" ry="1.8" transform="rotate(-15 26 27)" fill="#D97706" />
          <ellipse cx="33" cy="26" rx="3.2" ry="1.8" transform="rotate(12 33 26)" fill="#B45309" />
          <ellipse cx="39" cy="28" rx="2.8" ry="1.7" fill="#D97706" />
        </g>
      );
    case 'white_rice':
    case 'brown_rice':
    case 'quinoa':
      return (
        <g>
          <path d="M13 30h38c-1 10-9 16-19 16s-18-6-19-16Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1.8" />
          <path
            d="M15 30c2-11 10-16 17-16s15 5 17 16H15Z"
            fill={key === 'white_rice' ? '#FFFFFF' : key === 'brown_rice' ? '#E7C89A' : '#F3D8A8'}
            stroke="#B45309"
            strokeWidth="1.4"
          />
          <circle cx="26" cy="23" r="1.4" fill={key === 'white_rice' ? '#CBD5E1' : '#92400E'} />
          <circle cx="34" cy="21" r="1.4" fill={key === 'white_rice' ? '#CBD5E1' : '#B45309'} />
          <circle cx="39" cy="25" r="1.4" fill={key === 'white_rice' ? '#CBD5E1' : '#78350F'} />
          <path d="M27 11c0-2 2-3 2-5M35 11c0-2 2-3 2-5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'bread':
      return (
        <g>
          <path
            d="M17 22c0-5 5-9 15-9s15 4 15 9c0 2.5-1.5 4.5-3 5.5V44H20V27.5c-1.5-1-3-3-3-5.5Z"
            fill="#F3D19C"
            stroke="#92400E"
            strokeWidth="2.2"
          />
          <circle cx="27" cy="25" r="1.4" fill="#78350F" />
          <circle cx="35" cy="29" r="1.4" fill="#78350F" />
          <circle cx="29" cy="36" r="1.4" fill="#78350F" />
        </g>
      );
    case 'tortilla':
    case 'arepa':
      return (
        <g>
          <ellipse cx="32" cy="35" rx="18" ry="7" fill="#FCD34D" stroke="#B45309" strokeWidth="1.8" />
          <ellipse cx="32" cy="30" rx="18" ry="7" fill="#FDE68A" stroke="#B45309" strokeWidth="1.8" />
          <ellipse cx="32" cy="25" rx="17" ry="6.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <circle cx="26" cy="24" r="1.6" fill="#92400E" opacity="0.6" />
          <circle cx="37" cy="26" r="1.4" fill="#92400E" opacity="0.6" />
        </g>
      );
    case 'sweet_potato':
    case 'potato':
      return (
        <g>
          <ellipse
            cx="32"
            cy="30"
            rx="19"
            ry="11"
            transform="rotate(-18 32 30)"
            fill={key === 'sweet_potato' ? '#C2410C' : '#D4A373'}
            stroke={key === 'sweet_potato' ? '#7C2D12' : '#78350F'}
            strokeWidth="2"
          />
          <ellipse
            cx="33"
            cy="30"
            rx="12"
            ry="6.5"
            transform="rotate(-18 33 30)"
            fill={key === 'sweet_potato' ? '#FB923C' : '#FEF3C7'}
          />
        </g>
      );
    case 'pasta':
      return (
        <g>
          <path d="M14 31h36c-2 10-9 15-18 15s-16-5-18-15Z" fill="#0F766E" stroke="#115E59" strokeWidth="1.8" />
          <path
            d="M18 30c3-9 25-9 28 0M21 26c4-7 18-7 22 0M24 22c4-5 12-5 16 0"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="32" cy="23" r="3" fill="#DC2626" />
        </g>
      );
    case 'plantain':
      return (
        <g>
          <ellipse cx="24" cy="28" rx="9" ry="6" transform="rotate(-20 24 28)" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
          <ellipse cx="38" cy="35" rx="9" ry="6" transform="rotate(-20 38 35)" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <circle cx="24" cy="28" r="1.4" fill="#92400E" />
          <circle cx="38" cy="35" r="1.4" fill="#92400E" />
        </g>
      );
    case 'black_beans':
    case 'lentils':
    case 'chickpeas':
      return (
        <g>
          <path d="M14 31h36c-2 9-9 15-18 15s-16-6-18-15Z" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
          {[
            { cx: 23, cy: 27 },
            { cx: 31, cy: 25 },
            { cx: 39, cy: 27 },
            { cx: 27, cy: 31 },
            { cx: 35, cy: 31 },
          ].map((b, idx) => (
            <ellipse
              key={idx}
              cx={b.cx}
              cy={b.cy}
              rx="4"
              ry="3"
              fill={key === 'black_beans' ? '#1E293B' : key === 'lentils' ? '#B91C1C' : '#FCD34D'}
              stroke={key === 'black_beans' ? '#0F172A' : '#78350F'}
              strokeWidth="1.2"
            />
          ))}
        </g>
      );
    case 'edamame':
      return (
        <g>
          <path
            d="M14 37c4-11 16-20 33-20 2 8-4 20-16 24-7 2-14 0-17-4Z"
            fill="#4ADE80"
            stroke="#15803D"
            strokeWidth="2"
          />
          <circle cx="24" cy="33" r="3.4" fill="#16A34A" />
          <circle cx="32" cy="28" r="3.6" fill="#16A34A" />
          <circle cx="40" cy="23" r="3.2" fill="#16A34A" />
        </g>
      );
    case 'avocado':
      return (
        <g>
          <path
            d="M32 13c7 0 14 10 14 20 0 9-6 15-14 15s-14-6-14-15c0-10 7-20 14-20Z"
            fill="#166534"
            stroke="#14532D"
            strokeWidth="2"
          />
          <path d="M32 16c5 0 11 8 11 17 0 7-4 12-11 12s-11-5-11-12c0-9 6-17 11-17Z" fill="#BEF264" />
          <circle cx="32" cy="34" r="6" fill="#78350F" />
          <circle cx="30.2" cy="32.2" r="1.6" fill="#B45309" />
        </g>
      );
    case 'olive_oil':
      return (
        <g>
          <rect x="23" y="21" width="18" height="25" rx="5" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
          <rect x="28" y="13" width="8" height="8" rx="1.5" fill="#D97706" />
          <path d="M32 28c0 0-5 5-5 8.5a5 5 0 0 0 10 0C37 33 32 28 32 28Z" fill="#FEF08A" />
        </g>
      );
    case 'almonds':
    case 'walnuts':
      return (
        <g>
          <ellipse
            cx="24"
            cy="30"
            rx="6.5"
            ry="10"
            transform="rotate(-24 24 30)"
            fill={key === 'walnuts' ? '#A16207' : '#B45309'}
            stroke="#78350F"
            strokeWidth="1.8"
          />
          <ellipse
            cx="39"
            cy="29"
            rx="6.5"
            ry="10"
            transform="rotate(20 39 29)"
            fill={key === 'walnuts' ? '#CA8A04' : '#D97706'}
            stroke="#78350F"
            strokeWidth="1.8"
          />
        </g>
      );
    case 'peanut_butter':
      return (
        <g>
          <rect x="20" y="20" width="24" height="25" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <rect x="21" y="14" width="22" height="6" rx="2" fill="#92400E" />
          <rect x="23" y="27" width="18" height="11" rx="2" fill="#FEF3C7" />
        </g>
      );
    case 'chia':
      return (
        <g>
          <ellipse cx="32" cy="31" rx="16" ry="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
          {[
            [24, 29], [30, 27], [36, 29], [28, 33], [34, 34], [40, 31], [32, 30],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="1.7" fill="#1E293B" />
          ))}
        </g>
      );
    case 'banana':
      return (
        <g>
          <path
            d="M16 37c9 6 25 2 32-16 1-2-1-5-3-4-4 9-16 16-28 15-3 0-3 4-1 5Z"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M44 17l3-4" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'apple':
      return (
        <g>
          <path
            d="M32 20c-7-4-15 1-15 11 0 10 7 16 12 16 2 0 3-1 3-1s1 1 3 1c5 0 12-6 12-16 0-10-8-15-15-11Z"
            fill="#EF4444"
            stroke="#B91C1C"
            strokeWidth="2"
          />
          <path d="M32 20c0-4 2-7 4-8" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M33 14c3-3 8-2 9 1-4 2-7 1-9-1Z" fill="#22C55E" />
        </g>
      );
    case 'blueberries':
      return (
        <g>
          <circle cx="24" cy="34" r="8" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.8" />
          <circle cx="38" cy="35" r="8" fill="#2563EB" stroke="#1E40AF" strokeWidth="1.8" />
          <circle cx="31" cy="24" r="8" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.8" />
          <circle cx="31" cy="20" r="2" fill="#1E3A8A" />
        </g>
      );
    case 'strawberries':
      return (
        <g>
          <path
            d="M32 46c-8-4-14-14-12-22 2-6 22-6 24 0 2 8-4 18-12 22Z"
            fill="#E11D48"
            stroke="#9F1239"
            strokeWidth="2"
          />
          <path d="M23 19l9 3 9-3-5-5-4 3-4-3-5 5Z" fill="#22C55E" />
          <circle cx="27" cy="28" r="1.1" fill="#FDE047" />
          <circle cx="36" cy="28" r="1.1" fill="#FDE047" />
          <circle cx="32" cy="35" r="1.1" fill="#FDE047" />
        </g>
      );
    case 'mango':
    case 'papaya':
      return (
        <g>
          <ellipse
            cx="32"
            cy="30"
            rx="16"
            ry="11"
            transform="rotate(-24 32 30)"
            fill={key === 'papaya' ? '#FB7185' : '#F59E0B'}
            stroke="#B45309"
            strokeWidth="2"
          />
          {key === 'papaya' ? (
            <>
              <circle cx="29" cy="30" r="1.6" fill="#1E293B" />
              <circle cx="33" cy="28" r="1.6" fill="#1E293B" />
              <circle cx="35" cy="32" r="1.6" fill="#1E293B" />
            </>
          ) : (
            <path d="M24 26l14 7M29 21l8 15" stroke="#FEF3C7" strokeWidth="1.5" opacity="0.65" />
          )}
        </g>
      );
    case 'orange':
      return (
        <g>
          <circle cx="32" cy="30" r="15" fill="#F97316" stroke="#C2410C" strokeWidth="2" />
          <circle cx="32" cy="30" r="11.5" fill="#FDBA74" />
          <path d="M32 19v22M21 30h22M24 22l16 16M40 22L24 38" stroke="#FFF7ED" strokeWidth="1.8" />
        </g>
      );
    case 'broccoli':
      return (
        <g>
          <path d="M28 33h8l2 13H26l2-13Z" fill="#86EFAC" stroke="#15803D" strokeWidth="1.8" />
          <circle cx="24" cy="26" r="8" fill="#16A34A" stroke="#14532D" strokeWidth="1.6" />
          <circle cx="39" cy="26" r="8" fill="#15803D" stroke="#14532D" strokeWidth="1.6" />
          <circle cx="32" cy="20" r="9" fill="#22C55E" stroke="#14532D" strokeWidth="1.6" />
        </g>
      );
    case 'spinach':
      return (
        <g>
          <path d="M33 44c-9-3-14-14-10-23 3-6 12-8 16-3 4 6 2 20-6 26Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.8" />
          <path d="M32 45V21M32 32l-5-4M32 27l5-3" stroke="#86EFAC" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    case 'salad':
      return (
        <g>
          <path d="M12 30h40c-2 11-10 16-20 16s-18-5-20-16Z" fill="#0F766E" stroke="#115E59" strokeWidth="1.8" />
          <circle cx="24" cy="26" r="6" fill="#22C55E" />
          <circle cx="33" cy="24" r="6.5" fill="#4ADE80" />
          <circle cx="41" cy="27" r="5.5" fill="#16A34A" />
          <circle cx="28" cy="27" r="2.6" fill="#EF4444" />
          <circle cx="38" cy="25" r="2.4" fill="#FACC15" />
        </g>
      );
    case 'asparagus':
      return (
        <g>
          <path d="M24 44l4-26M32 45V16M40 44l-4-26" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
          <circle cx="28" cy="18" r="2.5" fill="#14532D" />
          <circle cx="32" cy="15" r="2.5" fill="#14532D" />
          <circle cx="36" cy="18" r="2.5" fill="#14532D" />
        </g>
      );
    case 'peppers':
      return (
        <g>
          <path d="M21 21c-4 1-6 6-5 14 1 6 5 10 11 10 3 0 5-1 5-1s2 1 5 1c6 0 10-4 11-10 1-8-1-13-5-14-4-1-8 1-11 1s-7-2-11-1Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <path d="M32 21v-5" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'guacamole':
    case 'hummus':
      return (
        <g>
          <path d="M13 30h38c-2 10-9 16-19 16s-17-6-19-16Z" fill="#334155" stroke="#0F172A" strokeWidth="1.8" />
          <ellipse cx="32" cy="29" rx="18" ry="6" fill={key === 'guacamole' ? '#84CC16' : '#FDE68A'} stroke={key === 'guacamole' ? '#4D7C0F' : '#D97706'} strokeWidth="1.6" />
          <circle cx="29" cy="28" r="2" fill="#EF4444" />
          <circle cx="36" cy="29" r="1.8" fill={key === 'guacamole' ? '#16A34A' : '#B91C1C'} />
        </g>
      );
    case 'tacos':
      return (
        <g>
          <path d="M13 37c0-10 8-18 19-18s19 8 19 18H13Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <circle cx="24" cy="28" r="3" fill="#16A34A" />
          <circle cx="32" cy="26" r="3.2" fill="#EF4444" />
          <circle cx="39" cy="29" r="3" fill="#B45309" />
        </g>
      );
    case 'ceviche':
      return (
        <g>
          <path d="M14 29h36c-2 11-9 16-18 16s-16-5-18-16Z" fill="#0284C7" stroke="#0369A1" strokeWidth="1.8" />
          <ellipse cx="32" cy="28" rx="17" ry="5.5" fill="#F8FAFC" />
          <rect x="23" y="25" width="6" height="5" rx="1.5" fill="#FDA4AF" />
          <rect x="33" y="26" width="6" height="5" rx="1.5" fill="#FDE047" />
          <path d="M29 24c2-2 5-2 7 0" stroke="#A21CAF" strokeWidth="2" fill="none" />
        </g>
      );
    case 'sushi':
      return (
        <g>
          <rect x="15" y="21" width="18" height="22" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
          <ellipse cx="24" cy="22" rx="9" ry="4" fill="#FFFFFF" />
          <circle cx="24" cy="22" r="3" fill="#FB7185" />
          <rect x="32" y="24" width="18" height="21" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
          <ellipse cx="41" cy="25" rx="9" ry="4" fill="#FFFFFF" />
          <circle cx="41" cy="25" r="3" fill="#FB7185" />
        </g>
      );
    case 'paella':
      return (
        <g>
          <circle cx="32" cy="31" r="16" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="31" r="13" fill="#FACC15" />
          <circle cx="27" cy="29" r="2.8" fill="#FB7185" />
          <circle cx="37" cy="33" r="2.8" fill="#FB7185" />
          <circle cx="33" cy="26" r="2.2" fill="#16A34A" />
        </g>
      );
    case 'dark_chocolate':
      return (
        <g>
          <rect x="16" y="16" width="32" height="30" rx="4" fill="#451A03" stroke="#290F02" strokeWidth="2" />
          <path d="M16 26h32M16 36h32M27 16v30M37 16v30" stroke="#78350F" strokeWidth="1.8" />
        </g>
      );
    case 'rice_cakes':
      return (
        <g>
          <circle cx="32" cy="30" r="15" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <circle cx="27" cy="26" r="2" fill="#FEF3C7" />
          <circle cx="36" cy="27" r="2.2" fill="#FEF3C7" />
          <circle cx="31" cy="34" r="2.2" fill="#FEF3C7" />
        </g>
      );
    case 'protein_bar':
      return (
        <g>
          <rect x="14" y="22" width="36" height="17" rx="5" transform="rotate(-12 32 30)" fill="#581C87" stroke="#3B0764" strokeWidth="2" />
          <path d="M19 30l26-6" stroke="#C084FC" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'coffee':
    case 'matcha':
      return (
        <g>
          <path d="M18 22h24v15a9 9 0 0 1-9 9h-6a9 9 0 0 1-9-9V22Z" fill="#F8FAFC" stroke="#334155" strokeWidth="2" />
          <path d="M42 25h4a4 4 0 0 1 0 8h-4" fill="none" stroke="#334155" strokeWidth="2" />
          <ellipse cx="30" cy="22" rx="12" ry="3.5" fill={key === 'matcha' ? '#22C55E' : '#451A03'} />
          <path d="M25 14c0-2 2-3 2-5M33 14c0-2 2-3 2-5" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'orange_juice':
      return (
        <g>
          <path d="M22 17h20l-2 28H24l-2-28Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" strokeLinejoin="round" />
          <path d="M23 23h18l-1.5 20.5h-15L23 23Z" fill="#F97316" />
          <circle cx="41" cy="18" r="5" fill="#FDBA74" stroke="#EA580C" strokeWidth="1.5" />
        </g>
      );
    case 'fish_white':
      return (
        <g>
          <path d="M12 31c6-9 20-12 32-6l8-6v24l-8-6c-12 6-26 3-32-6Z" fill="#E2E8F0" stroke="#475569" strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 28c6 1 13 1 18-1" stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="30" r="1.7" fill="#0F172A" />
        </g>
      );
    case 'sardines':
      return (
        <g>
          <rect x="13" y="21" width="38" height="22" rx="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <path d="M18 28c6-3 17-3 25 0-8 3-19 3-25 0Z" fill="#64748B" />
          <path d="M18 35c6-3 17-3 25 0-8 3-19 3-25 0Z" fill="#475569" />
          <circle cx="46" cy="24" r="3" fill="#94A3B8" />
        </g>
      );
    case 'lamb':
      return (
        <g>
          <path d="M15 32c0-8 7-13 17-12 10 1 18 6 18 14 0 8-8 12-18 12-10 0-17-5-17-14Z" fill="#991B1B" stroke="#7F1D1D" strokeWidth="2" />
          <path d="M35 20l10-8" stroke="#FEF3C7" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="26" cy="32" rx="7" ry="4" fill="#FCA5A5" opacity="0.6" />
        </g>
      );
    case 'fermented_dairy':
      return (
        <g>
          <path d="M19 19h26l-3 26H22l-3-26Z" fill="#F8FAFC" stroke="#0284C7" strokeWidth="2" strokeLinejoin="round" />
          <rect x="17" y="14" width="30" height="5" rx="2" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.6" />
          <path d="M25 30c2-2 5-2 7 0s5 2 7 0" stroke="#0284C7" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'soup_stew':
      return (
        <g>
          <path d="M12 29h40c-2 11-9 17-20 17s-18-6-20-17Z" fill="#0F766E" stroke="#115E59" strokeWidth="2" />
          <ellipse cx="32" cy="28" rx="19" ry="5.5" fill="#EA580C" stroke="#9A3412" strokeWidth="1.4" />
          <circle cx="25" cy="28" r="2.2" fill="#FDE047" />
          <circle cx="34" cy="29" r="2.5" fill="#FEF3C7" />
          <circle cx="40" cy="27" r="2" fill="#22C55E" />
          <path d="M25 18c0-2 2-3 2-5M33 17c0-2 2-3 2-5M40 18c0-2 2-3 2-5" stroke="#94A3B8" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'ramen_pho':
      return (
        <g>
          <path d="M13 30h38c-2 11-9 16-19 16s-17-5-19-16Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <ellipse cx="32" cy="29" rx="18" ry="5.5" fill="#D97706" />
          <path d="M20 29c4 2 8-2 12 0s8 2 12 0" stroke="#FDE68A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx="25" cy="26" r="4" fill="#FFFDF7" />
          <circle cx="25" cy="26" r="2" fill="#F59E0B" />
          <path d="M35 20l15-7M37 23l14-4" stroke="#92400E" strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'curry':
      return (
        <g>
          <path d="M13 30h38c-2 10-9 16-19 16s-17-6-19-16Z" fill="#9A3412" stroke="#7C2D12" strokeWidth="2" />
          <ellipse cx="32" cy="29" rx="18" ry="6" fill="#F59E0B" />
          <rect x="23" y="25" width="6" height="5" rx="1.5" fill="#FEF3C7" />
          <rect x="33" y="26" width="6" height="5" rx="1.5" fill="#FDE68A" />
          <circle cx="31" cy="23" r="2.2" fill="#16A34A" />
        </g>
      );
    case 'poke_bowl':
      return (
        <g>
          <path d="M12 29h40c-2 11-9 17-20 17s-18-6-20-17Z" fill="#0F766E" stroke="#115E59" strokeWidth="2" />
          <ellipse cx="32" cy="28" rx="19" ry="6.5" fill="#F8FAFC" />
          <rect x="20" y="24" width="8" height="6" rx="2" fill="#FB7185" />
          <circle cx="34" cy="26" r="4" fill="#84CC16" />
          <circle cx="42" cy="27" r="3.5" fill="#22C55E" />
          <circle cx="29" cy="30" r="2" fill="#F59E0B" />
        </g>
      );
    case 'risotto':
      return (
        <g>
          <ellipse cx="32" cy="34" rx="20" ry="11" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <ellipse cx="32" cy="33" rx="14" ry="7.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
          <circle cx="27" cy="32" r="2.2" fill="#92400E" />
          <circle cx="35" cy="34" r="2.4" fill="#78350F" />
          <circle cx="33" cy="30" r="1.5" fill="#16A34A" />
        </g>
      );
    case 'lasagna':
      return (
        <g>
          <rect x="15" y="22" width="34" height="20" rx="3" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <path d="M15 28h34M15 35h34" stroke="#DC2626" strokeWidth="3.2" />
          <path d="M18 22c4-3 10-3 14 0s10-3 14 0" fill="#FEF08A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="32" cy="20" r="2.2" fill="#16A34A" />
        </g>
      );
    case 'falafel':
      return (
        <g>
          <circle cx="24" cy="34" r="8" fill="#B45309" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="40" cy="34" r="8" fill="#D97706" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="32" cy="23" r="8" fill="#92400E" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="32" cy="23" r="3" fill="#16A34A" />
        </g>
      );
    case 'empanada_dumpling':
      return (
        <g>
          <path d="M13 35c0-10 9-17 19-17s19 7 19 17c-6 4-32 4-38 0Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 33c5-4 11-4 16-2s11-2 16 2" stroke="#D97706" strokeWidth="1.8" strokeDasharray="3 3" fill="none" />
        </g>
      );
    case 'shakshuka':
      return (
        <g>
          <circle cx="32" cy="32" r="16" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="32" cy="32" r="13" fill="#DC2626" />
          <circle cx="27" cy="30" r="4.5" fill="#FFFDF7" />
          <circle cx="27" cy="30" r="2.2" fill="#F59E0B" />
          <circle cx="37" cy="34" r="4.5" fill="#FFFDF7" />
          <circle cx="37" cy="34" r="2.2" fill="#F59E0B" />
        </g>
      );
    case 'pancakes':
      return (
        <g>
          <ellipse cx="32" cy="39" rx="16" ry="5.5" fill="#D97706" stroke="#92400E" strokeWidth="1.6" />
          <ellipse cx="32" cy="33" rx="16" ry="5.5" fill="#F59E0B" stroke="#92400E" strokeWidth="1.6" />
          <ellipse cx="32" cy="27" rx="15" ry="5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.6" />
          <circle cx="27" cy="25" r="2.5" fill="#3B82F6" />
          <circle cx="35" cy="25" r="2.5" fill="#E11D48" />
        </g>
      );
    case 'tortilla_espanola':
      return (
        <g>
          <ellipse cx="32" cy="34" rx="18" ry="10" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          <ellipse cx="32" cy="30" rx="18" ry="8" fill="#FEF08A" stroke="#CA8A04" strokeWidth="1.8" />
          <circle cx="25" cy="30" r="2.5" fill="#FDE68A" />
          <circle cx="38" cy="31" r="2.2" fill="#D97706" opacity="0.5" />
        </g>
      );
    case 'ratatouille':
      return (
        <g>
          <circle cx="32" cy="32" r="16" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          <circle cx="26" cy="28" r="5" fill="#7E22CE" />
          <circle cx="37" cy="28" r="5" fill="#DC2626" />
          <circle cx="32" cy="37" r="5" fill="#16A34A" />
          <circle cx="32" cy="32" r="4" fill="#FACC15" />
        </g>
      );
    case 'tabbouleh':
    case 'kale_greens':
      return (
        <g>
          <path d="M16 36c2-11 10-19 21-20 5 10 2 22-8 26-6 2-12 0-13-6Z" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <path d="M23 39c6-7 11-14 14-21" stroke="#86EFAC" strokeWidth="2" strokeLinecap="round" />
          {key === 'tabbouleh' && (
            <>
              <circle cx="28" cy="29" r="2.2" fill="#EF4444" />
              <circle cx="35" cy="34" r="2" fill="#FDE68A" />
            </>
          )}
        </g>
      );
    case 'carrot_beets':
      return (
        <g>
          <path d="M20 44l18-24c3 2 5 5 5 8L20 44Z" fill="#F97316" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M38 20c2-5 6-7 9-6M41 23c4-3 7-3 9-1" stroke="#16A34A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      );
    case 'mushroom':
      return (
        <g>
          <path d="M15 31c0-10 8-16 17-16s17 6 17 16H15Z" fill="#A16207" stroke="#713F12" strokeWidth="2" />
          <rect x="27" y="31" width="10" height="14" rx="3" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        </g>
      );
    case 'tomato':
      return (
        <g>
          <circle cx="32" cy="33" r="14" fill="#EF4444" stroke="#B91C1C" strokeWidth="2" />
          <path d="M26 20l6 3 6-3-3-5-3 3-3-3-3 5Z" fill="#16A34A" />
          <circle cx="27" cy="29" r="2" fill="#FCA5A5" opacity="0.8" />
        </g>
      );
    case 'pineapple_melon':
      return (
        <g>
          <path d="M15 34c4 9 13 13 22 10 9-3 14-11 12-19l-34 9Z" fill="#EF4444" stroke="#16A34A" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="28" cy="34" r="1.4" fill="#1E293B" />
          <circle cx="35" cy="32" r="1.4" fill="#1E293B" />
          <circle cx="39" cy="36" r="1.4" fill="#1E293B" />
        </g>
      );
    case 'pomegranate':
      return (
        <g>
          <circle cx="32" cy="33" r="14" fill="#BE123C" stroke="#881337" strokeWidth="2" />
          <path d="M27 19l2-5 3 3 3-3 2 5Z" fill="#9F1239" />
          <circle cx="28" cy="32" r="2" fill="#FDA4AF" />
          <circle cx="35" cy="30" r="2" fill="#FB7185" />
          <circle cx="32" cy="38" r="2" fill="#FDA4AF" />
        </g>
      );
    case 'berries_mix':
    case 'acai_bowl':
      return (
        <g>
          <path d="M13 31h38c-2 10-9 15-19 15s-17-5-19-15Z" fill="#4C1D95" stroke="#2E1065" strokeWidth="1.8" />
          <ellipse cx="32" cy="30" rx="18" ry="5.5" fill="#7E22CE" />
          <circle cx="26" cy="27" r="3.5" fill="#E11D48" />
          <circle cx="34" cy="26" r="3.5" fill="#2563EB" />
          <circle cx="39" cy="29" r="3" fill="#FACC15" />
        </g>
      );
    case 'nuts_seeds':
      return (
        <g>
          <ellipse cx="24" cy="31" rx="6" ry="9" transform="rotate(-22 24 31)" fill="#84CC16" stroke="#3F6212" strokeWidth="1.8" />
          <ellipse cx="39" cy="30" rx="6" ry="9" transform="rotate(20 39 30)" fill="#BEF264" stroke="#4D7C0F" strokeWidth="1.8" />
          <circle cx="32" cy="38" r="2.2" fill="#78350F" />
        </g>
      );
    case 'coconut_water':
      return (
        <g>
          <circle cx="32" cy="34" r="13" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="32" cy="25" rx="9" ry="3.5" fill="#F8FAFC" />
          <path d="M32 25l8-11" stroke="#22C55E" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'yerba_mate':
      return (
        <g>
          <path d="M21 24h22c2 10-2 20-11 21-9-1-13-11-11-21Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <ellipse cx="32" cy="24" rx="11" ry="3" fill="#16A34A" />
          <path d="M33 24l9-11" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      );
    case 'tea_hibiscus':
      return (
        <g>
          <path d="M22 18h20l-2 27H24l-2-27Z" fill="#FFE4E6" stroke="#9F1239" strokeWidth="2" strokeLinejoin="round" />
          <path d="M23 23h18l-1.5 20.5h-15L23 23Z" fill="#E11D48" />
          <rect x="27" y="26" width="5" height="5" rx="1" fill="#FFF1F2" opacity="0.6" />
        </g>
      );
    case 'grapes_pear':
      return (
        <g>
          <path d="M32 14v5" stroke="#78350F" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M32 17c3-2 7-2 8 1-3 2-6 1-8-1Z" fill="#22C55E" />
          <circle cx="27" cy="27" r="5" fill="#7E22CE" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="37" cy="27" r="5" fill="#9333EA" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="24" cy="35" r="5" fill="#9333EA" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="32" cy="35" r="5" fill="#A855F7" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="40" cy="35" r="5" fill="#7E22CE" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="28" cy="43" r="5" fill="#7E22CE" stroke="#581C87" strokeWidth="1.5" />
          <circle cx="36" cy="43" r="5" fill="#9333EA" stroke="#581C87" strokeWidth="1.5" />
        </g>
      );
    case 'corn_maize':
      return (
        <g>
          <ellipse cx="32" cy="30" rx="9" ry="16" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <path d="M25 23h14M24 29h16M24 35h16M26 41h12" stroke="#EAB308" strokeWidth="1.4" />
          <path d="M32 15v30M28 17v26M36 17v26" stroke="#CA8A04" strokeWidth="1.2" opacity="0.55" />
          <path d="M21 34c1 9 6 14 11 15-4-5-6-10-6-16Z" fill="#16A34A" stroke="#15803D" strokeWidth="1.5" />
          <path d="M43 34c-1 9-6 14-11 15 4-5 6-10 6-16Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
        </g>
      );
    case 'sandwich_burger':
      return (
        <g>
          <path d="M16 28c0-7 7-11 16-11s16 4 16 11H16Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
          <path d="M15 31c3-2 6 2 9 0s6 2 9 0 6 2 9 0 5 1 7 0" fill="none" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
          <rect x="16" y="33" width="32" height="5" rx="2.5" fill="#78350F" />
          <path d="M18 38h28l-2 7H20l-2-7Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.8" />
        </g>
      );
    case 'honey_jam':
      return (
        <g>
          <rect x="22" y="16" width="20" height="5" rx="2" fill="#B45309" />
          <rect x="19" y="21" width="26" height="26" rx="6" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
          <rect x="21" y="26" width="22" height="18" rx="4" fill="#F59E0B" />
          <ellipse cx="32" cy="35" rx="6" ry="3.5" fill="#FFFBEB" opacity="0.85" />
        </g>
      );
    case 'smoothie_drink':
      return (
        <g>
          <path d="M22 20h20l-3 27H25l-3-27Z" fill="#F472B6" stroke="#BE185D" strokeWidth="2" strokeLinejoin="round" />
          <path d="M20 20c2-4 6-5 12-5s10 1 12 5Z" fill="#FDF2F8" stroke="#BE185D" strokeWidth="1.6" />
          <path d="M35 16l6-7" stroke="#0D9488" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="29" cy="31" r="2.2" fill="#FBCFE8" />
        </g>
      );
    case 'water':
      return (
        <g>
          <path
            d="M32 12C32 12 19 25.5 19 35.5a13 13 0 0 0 26 0C45 25.5 32 12 32 12Z"
            fill="#38BDF8"
            stroke="#0284C7"
            strokeWidth="2"
          />
          <path d="M21 36a11 11 0 0 0 22 0c-3.5 1.8-7.5 1.8-11 0s-7.5-1.8-11 0Z" fill="#0EA5E9" opacity="0.55" />
          <path d="M25.5 34.5a6.5 6.5 0 0 0 6.5 6.5" fill="none" stroke="#E0F2FE" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="27" cy="26" r="1.8" fill="#E0F2FE" opacity="0.9" />
        </g>
      );
    default:
      return (
        <g>
          {/* Balanced ceramic studio plate */}
          <circle cx="32" cy="31" r="19" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="32" cy="31" r="14.5" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.3" />
          {/* Greens */}
          <circle cx="26" cy="27" r="4.8" fill="#22C55E" />
          <circle cx="29" cy="24" r="3.6" fill="#4ADE80" />
          {/* Protein cut */}
          <rect x="33" y="22" width="9.5" height="8" rx="3.2" fill="#F59E0B" stroke="#B45309" strokeWidth="1.4" />
          {/* Whole grains */}
          <circle cx="27" cy="36" r="4.6" fill="#FDE68A" stroke="#D97706" strokeWidth="1.2" />
          {/* Fresh tomato accent */}
          <circle cx="37.5" cy="35.5" r="3.2" fill="#EF4444" />
          <circle cx="36.6" cy="34.5" r="0.9" fill="#FCA5A5" />
        </g>
      );
  }
}

export const FoodIllustration: React.FC<FoodIllustrationProps> = ({
  foodName,
  category,
  illustrationKey,
  size = 'md',
  showGroupBadge = true,
  className = '',
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const group = category || inferFoodCategoryFromName(foodName);
  const specificKey = inferFoodIllustrationKey(foodName, group, illustrationKey);
  const theme = GROUP_THEMES[group] ?? GROUP_THEMES.custom!;

  const boxSize =
    size === 'lg' ? 'w-20 h-20 rounded-2xl' : size === 'sm' ? 'w-11 h-11 rounded-xl' : 'w-14 h-14 rounded-2xl';
  const accentBarHeight = size === 'lg' ? 'h-[3px]' : 'h-[2px]';

  return (
    <div
      className={`relative shrink-0 inline-flex items-center justify-center select-none overflow-hidden ${boxSize} ${className}`}
    >
      <div
        className="absolute inset-0 rounded-[inherit] dark:hidden"
        style={{
          background: `radial-gradient(circle at 32% 24%, #FFFFFF 0%, ${theme.bgLight} 92%)`,
          border: `1px solid ${theme.borderLight}`,
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 rounded-[inherit] hidden dark:block"
        style={{
          background: `radial-gradient(circle at 32% 24%, rgba(255,255,255,0.08) 0%, ${theme.bgDark} 90%)`,
          border: `1px solid ${theme.borderDark}`,
        }}
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 64 64"
        className="relative z-10 w-[86%] h-[86%]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`studioShadow_${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0F172A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`studioGloss_${uid}`} x1="16" y1="8" x2="48" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="32" cy="50" rx="18" ry="4.5" fill={`url(#studioShadow_${uid})`} />
        {renderSpecificFoodVector(specificKey)}
        <circle cx="23" cy="18" r="10" fill={`url(#studioGloss_${uid})`} pointerEvents="none" />
      </svg>

      {showGroupBadge && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 ${accentBarHeight}`}
          style={{ backgroundColor: theme.ringColor, opacity: 0.72 }}
        />
      )}
    </div>
  );
};
