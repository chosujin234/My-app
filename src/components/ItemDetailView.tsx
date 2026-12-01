import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Check,
  Heart,
  Lock,
  MapPin,
  Share2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  formatKRW,
  formatRelativeTime,
  getDefaultDescription,
} from '../data/campusData';
import type { Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

interface ItemDetailViewProps {
  listing: Listing;
  description?: string;
  isLiked: boolean;
  isOwner: boolean;
  onToggleLike: (id: string | number) => void;
  onBack: () => void;
  onStartChat: (listing: Listing, preferredSpot: string) => void;
  onOpenSafetyMap: (zoneId: string) => void;
  onDeleteListing: (id: string | number) => Promise<void>;
}

export function ItemDetailView({
  listing,
  description,
  isLiked,
  isOwner,
  onToggleLike,
  onBack,
  onStartChat,
  onOpenSafetyMap,
  onDeleteListing,
}: ItemDetailViewProps) {
  const [selectedSpot, setSelectedSpot] = useState<string>(
    CAMPUS_ZONES.find((z) => z.id === listing.campus_zone)?.id || CAMPUS_ZONES[0].id,
  );
  const [copiedShare, setCopiedShare] = useState(false);
  const [showSafePayModal, setShowSafePayModal] = useState(false);
  const [safePayDone, setSafePayDone] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeZone =
    CAMPUS_ZONES.find((z) => z.id === selectedSpot) || CAMPUS_ZONES[0];

  const handleShare = async () => {
    const shareText = `[인하공전 마켓] ${listing.title} (${formatKRW(listing.price_krw)}) · ${listing.campus_zone}`;
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Fallback ignored
    }
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDeleteListing(listing.id);
    setIsDeleting(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 lg:pb-8 space-y-4">
      {/* Top Action Header */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200/80 px-3 sm:px-4 py-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 hover:text-[#3325D3] min-h-[40px] px-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>목록으로</span>
        </button>

        <span className="text-sm font-bold text-slate-900">상품 상세</span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShare}
            aria-label="상품 링크 공유"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700"
          >
            {copiedShare ? (
              <Check className="w-4 h-4 text-emerald-600" />
            ) : (
              <Share2 className="w-4 h-4" />
            )}
          </button>
          {isOwner && (
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              aria-label="매물 삭제"
              className="w-10 h-10 rounded-xl hover:bg-rose-50 text-rose-600 flex items-center justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Responsive Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Columns: Photo, Listing Prose, Campus Safe Spot Selector */}
        <div className="lg:col-span-7 space-y-4">
          {/* Hero Product Image */}
          <div className="relative rounded-3xl overflow-hidden bg-white border border-slate-200/80 aspect-[4/3]">
            <ListingImage
              src={listing.image_url}
              alt={listing.title}
              category={listing.category}
            />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span className="px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-xs font-medium">
                {listing.urgency_badge || listing.category} (정상 작동 확인)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-xs font-mono tabular-nums">
                1/1
              </span>
            </div>
          </div>

          {/* Item Details Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium tabular-nums">
                {formatRelativeTime(listing.created_at)} 등록
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-[#FF5A2B]">
                <MapPin className="w-3.5 h-3.5" />
                {listing.campus_zone} 선호
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-slate-500">교환/환불 불가</span>
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {listing.title}
              </h1>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span>{listing.category}</span>
                <span aria-hidden="true">·</span>
                <span>조회 84</span>
                <span aria-hidden="true">·</span>
                <span>찜 {isLiked ? 15 : 14}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {description || getDefaultDescription(listing)}
            </div>

            <div className="rounded-2xl bg-[#F4F5FF] p-3.5 flex items-start gap-2.5 text-xs text-[#3325D3] font-medium leading-relaxed">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                인하공전 학생증 인증을 완료한 재학생 간 전용 안전거래 상품입니다.{' '}
                {listing.campus_zone} 직거래 시 현장 상태 확인 후 안전하게 거래하세요.
              </span>
            </div>
          </div>

          {/* Official Campus Safe Spot Selector */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#3325D3]" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    인하공전 공식 캠퍼스 안전거래 스팟
                  </h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  CCTV 집중 감시 구역 · 안전수칙 및 안심거래 보증
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenSafetyMap(selectedSpot)}
                className="text-xs font-bold text-[#3325D3] hover:underline whitespace-nowrap shrink-0 min-h-[36px]"
              >
                지도보기 ↗
              </button>
            </div>

            <div className="space-y-2.5">
              {CAMPUS_ZONES.map((zone) => {
                const isSelected = selectedSpot === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedSpot(zone.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                      isSelected
                        ? 'bg-[#F4F5FF] border-[#3325D3]'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? 'border-[#3325D3]' : 'border-slate-300'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2 h-2 rounded-full bg-[#3325D3]" />
                          )}
                        </span>
                        <span className="text-sm font-bold text-slate-900">
                          [{zone.title}]
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          zone.badgeTone === 'indigo'
                            ? 'bg-[#FF5A2B] text-white'
                            : zone.badgeTone === 'emerald'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {zone.badge}
                      </span>
                    </div>

                    <div className="mt-2 pl-6 flex flex-wrap gap-1.5 text-[11px] text-slate-600">
                      {zone.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded bg-white border border-slate-200/80 font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mini Interactive Campus Location Preview */}
            <div
              onClick={() => onOpenSafetyMap(selectedSpot)}
              className="relative h-32 rounded-2xl bg-[#E9EFF6] border border-slate-200 overflow-hidden cursor-pointer group"
            >
              <svg viewBox="0 0 600 160" className="w-full h-full object-cover">
                <rect width="600" height="160" fill="#E9EFF6" />
                <path d="M 0 110 Q 250 70 600 120" stroke="#FFFFFF" strokeWidth="14" fill="none" />
                <path d="M 190 0 L 210 160" stroke="#FFFFFF" strokeWidth="10" fill="none" />
                <rect x="90" y="30" width="90" height="45" rx="6" fill="#DCE4F0" />
                <rect x="240" y="20" width="100" height="48" rx="6" fill="#D4EDDA" />
                <rect x="370" y="45" width="95" height="48" rx="6" fill="#DCE4F0" />
              </svg>
              <div className="absolute bottom-2.5 left-2.5 bg-white/95 px-3 py-1.5 rounded-xl shadow-sm text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FF5A2B]" />
                <span>선택: {activeZone.title}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Seller Card & Desktop Sticky Action Box */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-6">
          {/* Seller Verification Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#3325D3] to-[#5E4DF7] text-white font-bold flex items-center justify-center shrink-0">
                  {listing.seller_name.slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {listing.seller_name}
                    </span>
                    <BadgeCheck className="w-4 h-4 text-[#3325D3] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    인하공전 재학 인증 · 인천 미추홀구
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className="text-sm font-extrabold text-[#3325D3] tabular-nums">
                  4.45 / 4.5
                </div>
                <div className="text-[11px] font-bold text-slate-500">A+ 과탑 매너</div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-3 border-t border-slate-100 text-center">
              <div>
                <div className="text-[11px] text-slate-500">응답속도</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5">5분 이내</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">판매상품</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5 tabular-nums">
                  14건
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">거래후기</div>
                <div className="text-xs font-bold text-slate-900 mt-0.5 tabular-nums">
                  38개
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-500">거래만족도</div>
                <div className="text-xs font-bold text-emerald-600 mt-0.5 tabular-nums">
                  100%
                </div>
              </div>
            </div>
          </div>

          {/* Desktop Action Card */}
          <div className="hidden lg:block bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500">재학생 특가</div>
                <div className="text-2xl font-extrabold text-[#FF5A2B] tabular-nums mt-0.5">
                  {formatKRW(listing.price_krw)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleLike(listing.id)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center gap-1.5 text-xs font-bold text-slate-700"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isLiked ? 'fill-[#FF5A2B] text-[#FF5A2B]' : 'text-slate-500'
                  }`}
                />
                <span className="tabular-nums">{isLiked ? 15 : 14}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSafePayDone(false);
                  setShowSafePayModal(true);
                }}
                className="h-12 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#3325D3] text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>안전 결제</span>
              </button>
              <button
                type="button"
                onClick={() => onStartChat(listing, activeZone.title)}
                className="h-12 rounded-xl bg-[#FF5A2B] hover:bg-[#EA4D20] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(255,90,43,0.28)] transition-colors"
              >
                <CalendarClock className="w-4 h-4" />
                <span>공강 직거래 약속</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onToggleLike(listing.id)}
          aria-label="관심 매물 찜하기"
          className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] text-slate-600"
        >
          <Heart
            className={`w-5 h-5 ${
              isLiked ? 'fill-[#FF5A2B] text-[#FF5A2B]' : 'text-slate-600'
            }`}
          />
          <span className="text-[10px] font-bold tabular-nums mt-0.5">
            {isLiked ? 15 : 14}
          </span>
        </button>

        <div className="min-w-0">
          <div className="text-[10px] font-semibold text-slate-500">재학생 특가</div>
          <div className="text-base font-extrabold text-[#FF5A2B] tabular-nums truncate">
            {formatKRW(listing.price_krw)}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setSafePayDone(false);
              setShowSafePayModal(true);
            }}
            className="h-11 px-3.5 rounded-xl bg-indigo-50 text-[#3325D3] text-xs font-bold whitespace-nowrap"
          >
            안전 결제
          </button>
          <button
            type="button"
            onClick={() => onStartChat(listing, activeZone.title)}
            className="h-11 px-4 rounded-xl bg-[#FF5A2B] text-white text-xs font-bold whitespace-nowrap shadow-sm"
          >
            공강 직거래 약속
          </button>
        </div>
      </div>

      {/* Safe Pay Modal */}
      {showSafePayModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                인하공전 캠퍼스 안전페이 에스크로
              </h3>
              <button
                type="button"
                onClick={() => setShowSafePayModal(false)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {safePayDone ? (
              <div className="py-4 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-slate-900">
                  안전결제 예치 요청이 완료되었습니다!
                </p>
                <p className="text-xs text-slate-500">
                  {activeZone.title}에서 물품 인수 확인 버튼을 누르기 전까지 대금이 안전하게 보호됩니다.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowSafePayModal(false);
                    onStartChat(listing, activeZone.title);
                  }}
                  className="w-full h-11 rounded-xl bg-[#3325D3] text-white text-sm font-bold"
                >
                  공강 채팅으로 시간 확정하기
                </button>
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-[#F7F8FA] p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">상품명</span>
                    <span className="font-bold text-slate-900 text-right max-w-[210px] truncate">
                      {listing.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">거래 스팟</span>
                    <span className="font-semibold text-[#3325D3]">{activeZone.title}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200">
                    <span className="text-slate-700 font-semibold">안전결제 금액</span>
                    <span className="font-extrabold text-[#FF5A2B] text-sm tabular-nums">
                      {formatKRW(listing.price_krw)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  재학생 간 수수료 0원! 물품을 직접 확인하고 거래 완료를 누르면 판매자에게 정산됩니다.
                </p>
                <button
                  type="button"
                  onClick={() => setSafePayDone(true)}
                  className="w-full h-11 rounded-xl bg-[#3325D3] hover:bg-[#281CB0] text-white text-sm font-bold"
                >
                  {formatKRW(listing.price_krw)} 안전결제 진행하기
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
