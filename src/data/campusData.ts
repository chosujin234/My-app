import type { Listing, NewListingPayload } from '../lib/supabase';

export const CAMPUS_CATEGORIES = [
  { id: '전체', label: '전체', shortLabel: '전체' },
  { id: '전공교재', label: '전공교재 📚', shortLabel: '전공교재' },
  { id: '실습기자재/노트북', label: '실습기자재/노트북 💻', shortLabel: '실습기자재' },
  { id: '실습복/유니폼', label: '실습복/유니폼 👔', shortLabel: '실습복/유니폼' },
  { id: '자취/생활용품', label: '자취/생활용품 🏠', shortLabel: '자취/생활' },
  { id: '공강나눔', label: '공강나눔 🌱', shortLabel: '공강나눔' },
] as const;

export interface CampusZoneInfo {
  id: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  badge: string;
  badgeTone: 'indigo' | 'emerald' | 'slate';
  tags: string[];
  walkTime: string;
  coordinates: { x: number; y: number };
  description: string;
}

export const CAMPUS_ZONES: CampusZoneInfo[] = [
  {
    id: '7호관 앞 직거래',
    title: '7호관/종합관 1층 로비',
    shortTitle: '7호관 앞 (컴퓨터/항공 실습동 로비)',
    subtitle: '쉬는시간 10분 내 빠른 접선 추천 · 무인택배함 앞',
    badge: '추천 스팟',
    badgeTone: 'indigo',
    tags: ['CCTV 완비', '유동인구 높음', '실습동 직통'],
    walkTime: '도보 1분',
    coordinates: { x: 26, y: 38 },
    description: '컴퓨터정보과, 항공운항과, 항공기계과 수업 이동 동선 중심에 위치해 공강 5분 거래에 가장 인기 높은 구역입니다.',
  },
  {
    id: '학생회관 로비',
    title: '학생회관 1층 안심존',
    shortTitle: '학생회관 1층 로비 (편의점 앞)',
    subtitle: '유동인구 최다 안심 스팟 · 학생식당 옆',
    badge: '경비 상주',
    badgeTone: 'emerald',
    tags: ['상시 경비 상주', '학생식당 옆', '안전지대'],
    walkTime: '도보 2분',
    coordinates: { x: 54, y: 52 },
    description: '점심시간과 오후 공강에 재학생이 가장 많이 모이는 학생회관 1층 편의점 앞 로비입니다.',
  },
  {
    id: '도서관 앞',
    title: '중앙도서관 앞 벤치',
    shortTitle: '중앙도서관 정문 벤치',
    subtitle: '조용하고 차분한 거래 스팟 · 밝은 조명',
    badge: '도보 3분',
    badgeTone: 'slate',
    tags: ['탁 트인 광장', '낮시간 추천', '밝은 조명'],
    walkTime: '도보 3분',
    coordinates: { x: 46, y: 26 },
    description: '전공 교재 상태 확인이나 노트북·계산기 작동 테스트를 차분히 진행하기 좋은 도서관 앞 광장입니다.',
  },
  {
    id: '인하대 후문 문화의거리',
    title: '인하대 후문 스타벅스 앞',
    shortTitle: '후문 문화의거리 입구',
    subtitle: '하교길 및 기숙사/원룸촌 방면',
    badge: '정문 도보 5분',
    badgeTone: 'slate',
    tags: ['캠퍼스 외곽 만남의 광장', '오후 만남 추천'],
    walkTime: '도보 5분',
    coordinates: { x: 78, y: 74 },
    description: '자취방 가전이나 부피가 있는 실습 키트를 하교길에 주고받기 편한 후문 문화의거리 초입입니다.',
  },
];

export const CAMPUS_DEPARTMENTS = [
  '공간정보빅데이터과',
  '컴퓨터정보과',
  '항공운항과',
  '항공기계과',
  '항공정비과',
  '기계공학과',
  '실내건축과',
  '전자공학과',
  '메카트로닉스과',
];

export const URGENCY_PRESETS = [
  'A+ 필기포함',
  '55사이즈',
  '풀구성 실습팩',
  '1인 가구추천',
  '오늘공강 직거래',
  '거의 새것',
  '후배 나눔',
];

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const PRESET_ITEM_IMAGES = [
  {
    id: 'textbook',
    label: '전공 교재',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EEF2FF"/>
            <stop offset="100%" stop-color="#E0E7FF"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg1)"/>
        <ellipse cx="200" cy="264" rx="135" ry="20" fill="#CBD5E1" opacity="0.55"/>
        <g transform="translate(88, 60) rotate(-4 112 100)">
          <rect x="0" y="16" width="224" height="176" rx="14" fill="#1E293B"/>
          <rect x="8" y="8" width="212" height="176" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
          <rect x="20" y="24" width="188" height="34" rx="6" fill="#3325D3"/>
          <text x="114" y="46" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">정밀기계공학 3판</text>
          <rect x="24" y="72" width="120" height="10" rx="5" fill="#E2E8F0"/>
          <rect x="24" y="92" width="160" height="8" rx="4" fill="#F1F5F9"/>
          <rect x="24" y="108" width="142" height="8" rx="4" fill="#F1F5F9"/>
          <circle cx="164" cy="138" r="24" fill="#EEF2FF" stroke="#3325D3" stroke-width="2.5"/>
          <path d="M150 138 L178 138 M164 124 L164 152" stroke="#3325D3" stroke-width="2"/>
          <rect x="208" y="40" width="20" height="16" rx="3" fill="#FF5A2B"/>
          <rect x="208" y="64" width="20" height="16" rx="3" fill="#FBBF24"/>
          <rect x="208" y="88" width="20" height="16" rx="3" fill="#10B981"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'uniform',
    label: '항공 유니폼',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F8FAFC"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg2)"/>
        <path d="M200 32 C200 22, 212 22, 212 32 C212 40, 200 42, 200 50" fill="none" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>
        <path d="M110 86 L200 50 L290 86" fill="none" stroke="#B45309" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M130 88 L200 66 L270 88 L286 206 L254 210 L246 132 L242 260 L158 260 L154 132 L146 210 L114 206 Z" fill="#1E2952"/>
        <path d="M180 72 L200 132 L220 72 Z" fill="#FFFFFF"/>
        <path d="M174 74 L196 134 L182 136 L166 88 Z" fill="#2A3970"/>
        <path d="M226 74 L204 134 L218 136 L234 88 Z" fill="#2A3970"/>
        <circle cx="200" cy="154" r="4" fill="#FBBF24"/>
        <circle cx="200" cy="174" r="4" fill="#FBBF24"/>
        <rect x="220" y="106" width="24" height="7" rx="3" fill="#FBBF24"/>
      </svg>
    `),
  },
  {
    id: 'ricecooker',
    label: '자취 가전',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF7ED"/>
            <stop offset="100%" stop-color="#FFEDD5"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg3)"/>
        <ellipse cx="200" cy="264" rx="110" ry="18" fill="#E2C7AE" opacity="0.5"/>
        <rect x="120" y="96" width="160" height="156" rx="40" fill="#FFFDF9" stroke="#E5E0D8" stroke-width="3"/>
        <path d="M126 116 C126 84, 274 84, 274 116 Z" fill="#F5EFE6" stroke="#E5E0D8" stroke-width="2"/>
        <rect x="172" y="74" width="56" height="18" rx="9" fill="#D6CFC4"/>
        <rect x="156" y="148" width="88" height="44" rx="14" fill="#1E293B"/>
        <text x="200" y="176" text-anchor="middle" font-family="monospace" font-size="18" font-weight="700" fill="#38BDF8">00:25</text>
        <circle cx="176" cy="212" r="7" fill="#FF5A2B"/>
        <circle cx="200" cy="212" r="7" fill="#CBD5E1"/>
        <circle cx="224" cy="212" r="7" fill="#CBD5E1"/>
      </svg>
    `),
  },
  {
    id: 'drafting',
    label: '실습 제도키트',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg4" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F1F5F9"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg4)"/>
        <rect x="64" y="64" width="272" height="192" rx="16" fill="#1E293B"/>
        <rect x="76" y="76" width="248" height="168" rx="10" fill="#334155"/>
        <line x1="200" y1="76" x2="200" y2="244" stroke="#475569" stroke-width="3"/>
        <rect x="96" y="96" width="14" height="128" rx="4" fill="#CBD5E1"/>
        <rect x="120" y="96" width="14" height="128" rx="4" fill="#94A3B8"/>
        <rect x="144" y="96" width="12" height="128" rx="4" fill="#FF5A2B"/>
        <polygon points="222,216 304,216 222,126" fill="#E2E8F0" opacity="0.9"/>
        <polygon points="236,202 276,202 236,158" fill="#334155"/>
        <path d="M266 96 L252 146 M266 96 L280 146" stroke="#FBBF24" stroke-width="5" stroke-linecap="round"/>
        <circle cx="266" cy="96" r="6" fill="#F8FAFC"/>
      </svg>
    `),
  },
  {
    id: 'multimeter',
    label: '전자회로 테스터기',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFDF5"/>
            <stop offset="100%" stop-color="#D1FAE5"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg5)"/>
        <rect x="134" y="42" width="132" height="232" rx="22" fill="#FF5A2B"/>
        <rect x="144" y="52" width="112" height="212" rx="16" fill="#1E293B"/>
        <rect x="158" y="68" width="84" height="50" rx="8" fill="#CBD5E1"/>
        <text x="200" y="101" text-anchor="middle" font-family="monospace" font-size="24" font-weight="700" fill="#0F172A">0.00V</text>
        <circle cx="200" cy="166" r="32" fill="#334155" stroke="#64748B" stroke-width="3"/>
        <line x1="200" y1="166" x2="220" y2="144" stroke="#FF5A2B" stroke-width="5" stroke-linecap="round"/>
        <circle cx="170" cy="232" r="10" fill="#EF4444" stroke="#F8FAFC" stroke-width="2"/>
        <circle cx="200" cy="232" r="10" fill="#0F172A" stroke="#F8FAFC" stroke-width="2"/>
        <circle cx="230" cy="232" r="10" fill="#0F172A" stroke="#F8FAFC" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'javabook',
    label: '파이썬/자바 교재',
    url: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320">
        <defs>
          <linearGradient id="bg6" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F5F3FF"/>
            <stop offset="100%" stop-color="#EDE9FE"/>
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#bg6)"/>
        <rect x="108" y="46" width="184" height="228" rx="14" fill="#3325D3"/>
        <rect x="108" y="46" width="22" height="228" rx="6" fill="#23179C"/>
        <rect x="144" y="76" width="128" height="44" rx="8" fill="#FFFFFF" opacity="0.16"/>
        <text x="208" y="104" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">JAVA / PYTHON</text>
        <text x="208" y="156" text-anchor="middle" font-family="monospace" font-size="22" font-weight="700" fill="#A5B4FC">{ code }</text>
        <rect x="150" y="196" width="116" height="10" rx="5" fill="#FFFFFF" opacity="0.35"/>
        <rect x="166" y="216" width="84" height="8" rx="4" fill="#FFFFFF" opacity="0.22"/>
      </svg>
    `),
  },
];

export const SAMPLE_LISTINGS_PAYLOAD: NewListingPayload[] = [
  {
    title: '정밀기계공학 3판 (A+ 필기 포함)',
    price_krw: 24000,
    category: '전공교재',
    seller_name: '기계과 22학번',
    campus_zone: '7호관 앞 직거래',
    urgency_badge: 'A+ 필기포함',
    image_url: PRESET_ITEM_IMAGES[0].url,
  },
  {
    title: '항공운항 면접 유니폼 수트 (55사이즈)',
    price_krw: 45000,
    category: '실습복/유니폼',
    seller_name: '항공운항 23학번',
    campus_zone: '학생회관 로비',
    urgency_badge: '55사이즈',
    image_url: PRESET_ITEM_IMAGES[1].url,
  },
  {
    title: '자취방 미니 밥솥 (상태 최상)',
    price_krw: 15000,
    category: '자취/생활용품',
    seller_name: '자취방 정리 24학번',
    campus_zone: '인하대 후문 문화의거리',
    urgency_badge: '1인 가구추천',
    image_url: PRESET_ITEM_IMAGES[2].url,
  },
  {
    title: '실내디자인 제도 실습세트 풀구성',
    price_krw: 18000,
    category: '실습기자재/노트북',
    seller_name: '실내건축 22학번',
    campus_zone: '도서관 앞',
    urgency_badge: '풀구성 실습팩',
    image_url: PRESET_ITEM_IMAGES[3].url,
  },
  {
    title: '[A급] 전자회로 실습 테스터기 + 교재 세트',
    price_krw: 32000,
    category: '실습기자재/노트북',
    seller_name: '항공정비과 22학번',
    campus_zone: '7호관 앞 직거래',
    urgency_badge: 'A급 풀세트',
    image_url: PRESET_ITEM_IMAGES[4].url,
  },
  {
    title: '자바 프로그래밍 입문 (개정판)',
    price_krw: 20000,
    category: '전공교재',
    seller_name: '컴공 24학번 코딩꿈나무',
    campus_zone: '7호관 앞 직거래',
    urgency_badge: '필기 없음',
    image_url: PRESET_ITEM_IMAGES[5].url,
  },
];

export const FALLBACK_PREVIEW_LISTINGS: Listing[] = SAMPLE_LISTINGS_PAYLOAD.map(
  (item, idx) => ({
    ...item,
    id: `preview-${idx + 1}`,
    created_at: new Date(Date.now() - (idx + 1) * 14 * 60 * 1000).toISOString(),
  }),
);

export function formatKRW(price: number): string {
  if (price === 0) return '0원 나눔';
  return `₩${new Intl.NumberFormat('ko-KR').format(price)}`;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '방금 전';
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
}

export function getDefaultDescription(listing: Listing): string {
  return `인하공전 재학생 인증 학우(${listing.seller_name})가 등록한 '${listing.title}' 매물입니다.\n\n• 거래 선호 장소: ${listing.campus_zone}\n• 카테고리: ${listing.category}\n• 공강 시간(12:20~13:00 또는 수업 사이 쉬는 시간)에 캠퍼스 안전 거래 존에서 직접 상태 확인 후 거래 가능합니다.\n\n인하공전 학생증 인증을 완료한 재학생 간 전용 안전거래 상품입니다.`;
}
