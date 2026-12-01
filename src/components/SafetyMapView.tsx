import { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import {
  CAMPUS_ZONES,
  formatKRW,
  formatRelativeTime,
} from '../data/campusData';
import type { Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

interface SafetyMapViewProps {
  listings: Listing[];
  initialZoneId?: string;
  onSelectListing: (listing: Listing) => void;
}

export function SafetyMapView({
  listings,
  initialZoneId,
  onSelectListing,
}: SafetyMapViewProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    initialZoneId || CAMPUS_ZONES[0].id,
  );

  const selectedZone = useMemo(
    () => CAMPUS_ZONES.find((z) => z.id === selectedZoneId) || CAMPUS_ZONES[0],
    [selectedZoneId],
  );

  const zoneListings = useMemo(
    () => listings.filter((item) => item.campus_zone === selectedZone.id),
    [listings, selectedZone],
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              인하공전 공식 캠퍼스 안전거래 지도
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              CCTV 집중 감시 구역과 경비 상주 스팟을 선택해 해당 위치 매물을 확인하세요
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
            <ShieldCheck className="w-4 h-4" />
            <span>용현캠퍼스 4대 안심존</span>
          </div>
        </div>

        {/* Interactive 2-column map + zone info on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Interactive Campus Map Canvas */}
          <div className="lg:col-span-7 relative rounded-2xl border border-slate-200 bg-[#EEF3F8] overflow-hidden min-h-[300px] sm:min-h-[360px]">
            {/* Stylized Yonghyun Campus Map Grid */}
            <svg
              viewBox="0 0 600 400"
              className="w-full h-full object-cover select-none"
              aria-label="인하공전 용현캠퍼스 안전거래 지도"
            >
              <rect width="600" height="400" fill="#E9EFF6" />
              {/* Campus Roads */}
              <path d="M 40 280 Q 240 240 560 320" stroke="#FFFFFF" strokeWidth="18" fill="none" />
              <path d="M 180 40 L 210 370" stroke="#FFFFFF" strokeWidth="14" fill="none" />
              <path d="M 380 50 L 360 360" stroke="#FFFFFF" strokeWidth="12" fill="none" />
              <path d="M 60 150 L 520 175" stroke="#FFFFFF" strokeWidth="12" fill="none" />

              {/* Green Campus Quad */}
              <rect x="215" y="175" width="135" height="80" rx="16" fill="#D4EDDA" />
              <text x="282" y="218" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2F6B44">
                용현 잔디광장
              </text>

              {/* Building Footprints */}
              <rect x="95" y="110" width="95" height="65" rx="8" fill="#DCE4F0" stroke="#CBD5E1" />
              <text x="142" y="146" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
                7호관 / 종합관
              </text>

              <rect x="235" y="65" width="100" height="65" rx="8" fill="#DCE4F0" stroke="#CBD5E1" />
              <text x="285" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
                중앙도서관
              </text>

              <rect x="305" y="185" width="105" height="68" rx="8" fill="#DCE4F0" stroke="#CBD5E1" />
              <text x="357" y="223" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
                학생회관
              </text>

              <rect x="435" y="275" width="115" height="62" rx="8" fill="#E2E8F0" stroke="#CBD5E1" />
              <text x="492" y="310" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">
                후문 문화의거리
              </text>
            </svg>

            {/* Interactive Zone Pins */}
            {CAMPUS_ZONES.map((zone) => {
              const isSelected = zone.id === selectedZone.id;
              const count = listings.filter((l) => l.campus_zone === zone.id).length;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  style={{
                    left: `${zone.coordinates.x}%`,
                    top: `${zone.coordinates.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full text-xs font-bold shadow-md transition-transform flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#3325D3] text-white scale-110 z-20 ring-4 ring-[#3325D3]/25'
                      : 'bg-white text-slate-800 hover:scale-105 z-10 border border-slate-200'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{zone.id.split(' ')[0]}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-indigo-50 text-[#3325D3]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <div className="bg-white/95 backdrop-blur-xs px-3 py-1.5 rounded-xl shadow-sm border border-slate-200/80 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#FF5A2B]" />
                <span>선택됨: {selectedZone.title}</span>
              </div>
            </div>
          </div>

          {/* Zone Selector & Security Specs */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              {CAMPUS_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZone.id;
                const count = listings.filter((l) => l.campus_zone === zone.id).length;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                      isSelected
                        ? 'bg-[#F4F5FF] border-[#3325D3] shadow-xs'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {zone.title}
                      </span>
                      <span className="text-[11px] font-bold text-[#3325D3] tabular-nums">
                        매물 {count}건
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{zone.subtitle}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-600">
                      {zone.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-900 text-white p-4 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-indigo-200">
                <Camera className="w-4 h-4" />
                <span>{selectedZone.title} 현장 안내</span>
              </div>
              <p className="text-slate-300 leading-relaxed">{selectedZone.description}</p>
              <div className="flex items-center gap-2 pt-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>정문 기준 {selectedZone.walkTime}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filtered Listings in Selected Safe Zone */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold text-slate-900">
            {selectedZone.title} 거래 가능 매물
          </h3>
          <span className="text-xs font-bold text-[#3325D3] tabular-nums">
            {zoneListings.length}건
          </span>
        </div>

        {zoneListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
            이 안전 스팟에 등록된 매물이 아직 없습니다. 다른 구역을 선택하거나 새 매물을 등록해보세요.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {zoneListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="bg-white rounded-2xl border border-slate-200/80 p-3 flex items-center gap-3.5 text-left hover:border-[#3325D3]/50 transition-colors"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ListingImage
                    src={item.image_url}
                    alt={item.title}
                    category={item.category}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-xs font-bold text-slate-900 line-clamp-1">
                    {item.title}
                  </div>
                  <div className="text-sm font-extrabold text-[#FF5A2B] tabular-nums">
                    {formatKRW(item.price_krw)}
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <span className="truncate">{item.seller_name}</span>
                    <span>·</span>
                    <span className="shrink-0">{formatRelativeTime(item.created_at)}</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
