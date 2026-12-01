import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Database,
  Flame,
  Heart,
  MapPin,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  CAMPUS_CATEGORIES,
  CAMPUS_ZONES,
  formatKRW,
  formatRelativeTime,
} from '../data/campusData';
import { SUPABASE_RLS_SQL, type Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

interface MarketplaceViewProps {
  listings: Listing[];
  isLoading: boolean;
  supabaseError: string | null;
  isUsingPreviewData: boolean;
  likedIds: Array<string | number>;
  onToggleLike: (id: string | number) => void;
  onSelectListing: (listing: Listing) => void;
  onStartChat: (listing: Listing) => void;
  onRefresh: () => void;
  onSeedSupabase: () => Promise<void>;
  isSeeding: boolean;
  onOpenSafetyMap: () => void;
}

export function MarketplaceView({
  listings,
  isLoading,
  supabaseError,
  isUsingPreviewData,
  likedIds,
  onToggleLike,
  onSelectListing,
  onStartChat,
  onRefresh,
  onSeedSupabase,
  isSeeding,
  onOpenSafetyMap,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('전체');
  const [selectedZone, setSelectedZone] = useState<string>('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc' | 'price_desc'>('latest');
  const [showFilters, setShowFilters] = useState(false);
  const [showSqlHelp, setShowSqlHelp] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const filteredListings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const matchesCategory =
        selectedCategory === '전체' ||
        item.category === selectedCategory ||
        (selectedCategory === '공강나눔' && item.price_krw === 0);

      const matchesZone =
        selectedZone === '전체' || item.campus_zone === selectedZone;

      const matchesQuery =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.seller_name.toLowerCase().includes(query) ||
        item.campus_zone.toLowerCase().includes(query) ||
        (item.urgency_badge && item.urgency_badge.toLowerCase().includes(query));

      return matchesCategory && matchesZone && matchesQuery;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price_krw - a.price_krw);
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [listings, searchQuery, selectedCategory, selectedZone, sortBy]);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_RLS_SQL);
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      setShowSqlHelp(true);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Campus Sub-Header & Search */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                인하공전 용현캠퍼스
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              용현캠퍼스 공식 학생 장터 · 재학생 인증 100% 직거래
            </p>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>새로고침</span>
          </button>
        </div>

        {/* Search + Filter Toggle */}
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2.5 bg-[#F3F4F8] rounded-xl px-3.5 min-h-[46px] border border-transparent focus-within:border-[#3325D3] focus-within:bg-white transition-colors">
            <Search className="w-4 h-4 text-[#3325D3] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공 교재, 실습복, 공강 나눔 검색"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="거래 장소 필터"
            className={`px-3.5 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-colors min-h-[46px] shrink-0 ${
              showFilters || selectedZone !== '전체'
                ? 'bg-[#3325D3] text-white border-[#3325D3]'
                : 'bg-[#F3F4F8] text-slate-700 border-transparent hover:bg-slate-200/70'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span className="hidden sm:inline">스팟 필터</span>
          </button>
        </div>

        {/* Expandable Campus Zone Filter */}
        {showFilters && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">안전 스팟:</span>
            {['전체', ...CAMPUS_ZONES.map((z) => z.id)].map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedZone === zone
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>
        )}

        {/* Live Campus Notice */}
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F5FF] px-3.5 py-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#3325D3] shrink-0" />
            <span className="text-slate-700 truncate">
              <strong className="font-semibold text-slate-900">항공운항과</strong> 학우가{' '}
              <strong className="font-semibold text-slate-900">7호관 앞</strong>에서 어피 유니폼 직거래 완료
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenSafetyMap}
            className="text-xs font-bold text-[#3325D3] hover:underline whitespace-nowrap shrink-0"
          >
            안전지도 보기
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CAMPUS_CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                isActive
                  ? 'bg-[#3325D3] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Trending Alert Strip */}
      <div className="rounded-2xl bg-[#FFF2EE] border border-[#FFDCD2] px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#FF5A2B]/15 text-[#FF5A2B] flex items-center justify-center shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#FF5A2B]">실시간 인기 급상승</div>
            <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
              컴퓨터정보과 개강 전공서 및 실습 키트 빠른 거래 중
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSelectedCategory('전공교재')}
          className="px-3.5 py-2 rounded-xl bg-[#FF5A2B] hover:bg-[#EA4D20] text-white text-xs font-bold whitespace-nowrap shrink-0 min-h-[38px]"
        >
          보러가기
        </button>
      </div>

      {/* Supabase Permission / Empty State Helper Banner */}
      {supabaseError && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-950">
                  Supabase `listings` 테이블 권한 확인 필요 (현재 캠퍼스 프리뷰 모드 동작 중)
                </p>
                <p className="text-xs text-amber-800 mt-0.5">
                  연동 응답: <span className="font-mono">{supabaseError}</span> — Supabase SQL Editor에서 `anon` 읽기/쓰기 권한을 허용하면 실시간 DB와 즉시 동기화됩니다.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowSqlHelp((v) => !v)}
                className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100/50 whitespace-nowrap"
              >
                {showSqlHelp ? 'SQL 닫기' : 'SQL 권한 설정 보기'}
              </button>
              <button
                type="button"
                onClick={onRefresh}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 whitespace-nowrap"
              >
                다시 연결
              </button>
            </div>
          </div>

          {showSqlHelp && (
            <div className="bg-slate-900 rounded-xl p-3.5 text-xs text-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">
                  Supabase SQL Editor에 붙여넣어 실행하세요
                </span>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? '복사됨' : 'SQL 복사'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-indigo-200">
                {SUPABASE_RLS_SQL}
              </pre>
            </div>
          )}
        </div>
      )}

      {!supabaseError && listings.length === 0 && !isLoading && (
        <div className="rounded-3xl bg-white border border-slate-200/80 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#3325D3] flex items-center justify-center mx-auto">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            Supabase `listings` 테이블이 비어 있습니다
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            아래 버튼을 눌러 인하공전 대표 캠퍼스 매물 6개를 Supabase에 바로 등록하거나, 우측/하단 등록 버튼으로 첫 매물을 올려보세요.
          </p>
          <button
            type="button"
            disabled={isSeeding}
            onClick={onSeedSupabase}
            className="px-5 py-2.5 rounded-xl bg-[#3325D3] hover:bg-[#281CB0] disabled:opacity-50 text-white text-sm font-bold transition-colors min-h-[44px]"
          >
            {isSeeding ? 'Supabase에 등록 중...' : '샘플 캠퍼스 매물 6개 Supabase에 채우기'}
          </button>
        </div>
      )}

      {/* Listings Header */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
            실시간 캠퍼스 매물
          </h3>
          <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[#3325D3] text-xs font-bold tabular-nums">
            {filteredListings.length}개
          </span>
          {isUsingPreviewData && (
            <span className="text-[11px] font-medium text-slate-500">
              (프리뷰 데이터)
            </span>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'latest' | 'price_asc' | 'price_desc')}
          aria-label="매물 정렬"
          className="text-xs sm:text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#3325D3]"
        >
          <option value="latest">최신순</option>
          <option value="price_asc">낮은 가격순</option>
          <option value="price_desc">높은 가격순</option>
        </select>
      </div>

      {/* Loading Skeleton */}
      {isLoading && listings.length === 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200/70 overflow-hidden animate-pulse"
            >
              <div className="aspect-[4/3] bg-slate-200" />
              <div className="p-3.5 space-y-2">
                <div className="h-3 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-5/6" />
                <div className="h-5 bg-slate-200 rounded w-1/3" />
                <div className="h-9 bg-slate-200 rounded-xl w-full mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredListings.length === 0 && listings.length > 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">
            조건에 맞는 캠퍼스 매물이 없습니다
          </p>
          <p className="text-xs text-slate-500">
            검색어나 카테고리, 안전 스팟 필터를 초기화해보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('전체');
              setSelectedZone('전체');
            }}
            className="mt-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
          >
            필터 초기화
          </button>
        </div>
      ) : (
        /* Responsive Listing Grid */
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {filteredListings.map((item) => {
            const isLiked = likedIds.includes(item.id);
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(51,37,211,0.08)] transition-shadow flex flex-col"
              >
                {/* Card Thumbnail */}
                <div
                  onClick={() => onSelectListing(item)}
                  className="relative aspect-[4/3] bg-slate-100 cursor-pointer overflow-hidden group"
                >
                  <ListingImage
                    src={item.image_url}
                    alt={item.title}
                    category={item.category}
                    className="group-hover:scale-[1.03] transition-transform duration-200"
                  />

                  {/* Heart button */}
                  <button
                    type="button"
                    aria-label={isLiked ? '관심 목록에서 제거' : '관심 목록에 추가'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(item.id);
                    }}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-sm flex items-center justify-center transition-transform active:scale-90"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isLiked ? 'fill-[#FF5A2B] text-[#FF5A2B]' : 'text-slate-600'
                      }`}
                    />
                  </button>

                  {/* Urgency Badge */}
                  {item.urgency_badge && (
                    <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold">
                      {item.urgency_badge}
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                  <div
                    onClick={() => onSelectListing(item)}
                    className="cursor-pointer space-y-1.5"
                  >
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#3325D3] truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">{item.campus_zone}</span>
                    </div>

                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.4em]">
                      {item.title}
                    </h4>

                    <div className="text-sm sm:text-base font-extrabold text-[#FF5A2B] tabular-nums">
                      {formatKRW(item.price_krw)}
                    </div>

                    <div className="text-[11px] text-slate-500 flex items-center justify-between gap-1 pt-0.5">
                      <span className="truncate font-medium text-slate-600">
                        {item.seller_name}
                      </span>
                      <span className="text-emerald-600 font-semibold whitespace-nowrap shrink-0 tabular-nums">
                        매너 4.4 ★
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center justify-between pt-0.5 tabular-nums">
                      <span>{item.category}</span>
                      <span>{formatRelativeTime(item.created_at)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartChat(item)}
                    className="mt-3 w-full h-9 sm:h-10 rounded-xl bg-[#3325D3] hover:bg-[#281CB0] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>채팅하기</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Campus Safety Footer Note */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-indigo-50 text-[#3325D3] flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs sm:text-sm font-bold text-slate-900">
            100% 인하공전 학생 인증 거래
          </p>
          <p className="text-xs text-slate-500 mt-0.5">
            교내 안전 스팟(7호관, 학관, 도서관)에서 공강 시간을 활용해 안심 직거래하세요.
          </p>
        </div>
      </div>
    </div>
  );
}
