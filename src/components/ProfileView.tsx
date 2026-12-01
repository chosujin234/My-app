import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Handshake,
  MapPin,
  Pencil,
  ThumbsUp,
  X,
} from 'lucide-react';
import { CAMPUS_DEPARTMENTS, formatKRW } from '../data/campusData';
import type { Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';
import type { StudentProfile } from './OnboardingView';

interface ProfileViewProps {
  profile: StudentProfile;
  listings: Listing[];
  likedIds: Array<string | number>;
  completedTradeCount: number;
  onUpdateProfile: (updated: StudentProfile) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenOnboarding: () => void;
}

type HistoryTab = 'sales' | 'purchases' | 'shares' | 'likes';

const PRAISE_KEYWORDS = [
  { label: '⚡ 수업 시간 딱 맞춰주세요', count: 24 },
  { label: '📖 교재 밑줄 없이 깨끗해요', count: 19 },
  { label: '🤝 친절한 학과 동문', count: 15 },
  { label: '💡 실습 꿀팁도 알려주셨어요', count: 11 },
];

export function ProfileView({
  profile,
  listings,
  likedIds,
  completedTradeCount,
  onUpdateProfile,
  onSelectListing,
  onOpenOnboarding,
}: ProfileViewProps) {
  const [activeTab, setActiveTab] = useState<HistoryTab>('sales');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);
  const [editGrade, setEditGrade] = useState(profile.grade);

  const deptShort = profile.department.replace('과', '');

  const salesItems = useMemo(
    () =>
      listings.filter(
        (l) =>
          l.seller_name.includes(deptShort) ||
          l.seller_name.includes(profile.name.slice(0, 2)),
      ),
    [listings, deptShort, profile.name],
  );

  const shareItems = useMemo(
    () => listings.filter((l) => l.price_krw === 0 || l.category === '공강나눔'),
    [listings],
  );

  const likedItems = useMemo(
    () => listings.filter((l) => likedIds.includes(l.id)),
    [listings, likedIds],
  );

  const purchaseItems = useMemo(
    () => listings.slice(0, 2),
    [listings],
  );

  const tabItems = useMemo(() => {
    if (activeTab === 'sales') return salesItems;
    if (activeTab === 'purchases') return purchaseItems;
    if (activeTab === 'shares') return shareItems;
    return likedItems;
  }, [activeTab, salesItems, purchaseItems, shareItems, likedItems]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name: editName.trim() || profile.name,
      department: editDept,
      grade: editGrade,
    });
    setShowEditModal(false);
  };

  const mannerPercent = Math.min(100, Math.round((profile.mannerScore / 4.5) * 100));

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Profile Card & Manner Credit Score */}
        <div className="lg:col-span-6 space-y-4">
          {/* Student Profile Header Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#3325D3] to-[#634FF5] text-white text-xl font-extrabold flex items-center justify-center shadow-sm">
                    {profile.name.slice(0, 2)}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#3325D3] border-2 border-white text-white flex items-center justify-center">
                    <BadgeCheck className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {profile.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-[#3325D3] text-[11px] font-bold">
                      {profile.verified ? '인하인인증' : '미인증'}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                    인하공업전문대학 {profile.department} {profile.grade}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditName(profile.name);
                  setEditDept(profile.department);
                  setEditGrade(profile.grade);
                  setShowEditModal(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F3F4F8] hover:bg-slate-200 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3 h-3" />
                <span>프로필 수정</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="w-full rounded-xl bg-[#F4F5FF] hover:bg-indigo-100/70 px-3.5 py-2.5 flex items-center justify-between text-xs font-bold text-[#3325D3] transition-colors"
            >
              <span className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>
                  {profile.verified
                    ? `공식 재학생 인증 완료 ✓ (${profile.studentId}@itc.ac.kr 연동)`
                    : '인하공전 @itc.ac.kr 재학생 인증하러 가기'}
                </span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Campus Trust & Manner Credit Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#3325D3]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  캠퍼스 신뢰 지수 & 매너학점
                </h3>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                갱신완료
              </span>
            </div>

            <div className="flex items-end justify-between gap-3">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-extrabold text-[#3325D3] tabular-nums">
                  {profile.mannerScore.toFixed(2)}
                </span>
                <span className="text-base font-bold text-slate-400 tabular-nums">
                  / 4.5
                </span>
              </div>
              <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200/70 text-xs font-bold text-amber-800">
                🏆 A+ 과탑 우수학우
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  style={{ width: `${mannerPercent}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#3325D3] via-[#5E4DF7] to-[#FF5A2B]"
                />
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-500">기준 최우수 학우선정</span>
                <span className="font-bold text-[#FF5A2B]">
                  상위 4% 최우수 신뢰 학우
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className="rounded-2xl bg-[#F7F8FA] p-3 text-center space-y-1">
                <Clock className="w-4 h-4 text-[#3325D3] mx-auto" />
                <div className="text-[11px] text-slate-500">시간 약속 엄수율</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums">
                  100%
                </div>
              </div>
              <div className="rounded-2xl bg-[#F7F8FA] p-3 text-center space-y-1">
                <Handshake className="w-4 h-4 text-emerald-600 mx-auto" />
                <div className="text-[11px] text-slate-500">공강 직거래</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums">
                  {28 + completedTradeCount}회
                </div>
              </div>
              <div className="rounded-2xl bg-[#F7F8FA] p-3 text-center space-y-1">
                <AlertTriangle className="w-4 h-4 text-slate-500 mx-auto" />
                <div className="text-[11px] text-slate-500">불량/노쇼 신고</div>
                <div className="text-base font-extrabold text-slate-900 tabular-nums">
                  0건
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Praise Keywords & Trade History Tabs */}
        <div className="lg:col-span-6 space-y-4">
          {/* Praise Keywords */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ThumbsUp className="w-4 h-4 text-[#FF5A2B]" />
                <h3 className="text-base font-extrabold text-slate-900">
                  학우들이 남긴 칭찬 키워드
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-500 tabular-nums">
                총 69개
              </span>
            </div>

            <div className="space-y-2">
              {PRAISE_KEYWORDS.map((kw) => (
                <div
                  key={kw.label}
                  className="flex items-center justify-between rounded-xl bg-[#F7F8FA] px-3.5 py-2.5 text-xs sm:text-sm"
                >
                  <span className="font-semibold text-slate-800">{kw.label}</span>
                  <span className="font-extrabold text-[#3325D3] tabular-nums">
                    +{kw.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity History Tabs */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-4">
            <div className="flex items-center gap-4 border-b border-slate-100 overflow-x-auto no-scrollbar">
              {[
                { id: 'sales' as const, label: `판매 내역 (${salesItems.length})` },
                { id: 'purchases' as const, label: `구매 내역 (${purchaseItems.length})` },
                { id: 'shares' as const, label: `나눔 내역 (${shareItems.length})` },
                { id: 'likes' as const, label: `관심 목록 (${likedItems.length})` },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-3 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                      isActive
                        ? 'border-[#3325D3] text-[#3325D3]'
                        : 'border-transparent text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {tabItems.length === 0 ? (
              <div className="py-8 text-center text-xs sm:text-sm text-slate-500">
                해당 내역이 아직 없습니다. 캠퍼스 매물을 둘러보고 관심 목록에 담아보세요!
              </div>
            ) : (
              <div className="space-y-2.5">
                {tabItems.slice(0, 5).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="w-full text-left rounded-2xl bg-[#F7F8FA] hover:bg-indigo-50/60 p-3 flex items-center gap-3.5 transition-colors"
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-white shrink-0">
                      <ListingImage
                        src={item.image_url}
                        alt={item.title}
                        category={item.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 shrink-0">
                          {activeTab === 'likes' ? '판매중' : '거래가능'}
                        </span>
                      </div>
                      <div className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatKRW(item.price_krw)}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>
                          {item.seller_name} · {item.campus_zone}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">프로필 수정</h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  닉네임 / 이름
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#F3F4F8] px-3.5 text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  소속 학과
                </label>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#F3F4F8] px-3.5 text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
                >
                  {CAMPUS_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  학년
                </label>
                <select
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  className="w-full h-11 rounded-xl bg-[#F3F4F8] px-3.5 text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
                >
                  <option value="1학년">1학년</option>
                  <option value="2학년">2학년</option>
                  <option value="3학년">3학년</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#3325D3] hover:bg-[#281CB0] text-white text-sm font-bold flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>저장하기</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
