import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  GraduationCap,
  Home,
  Map as MapIcon,
  MessageSquare,
  Plus,
  Store,
  UserCheck,
  X,
} from 'lucide-react';
import { ChatView, type ChatThread } from './components/ChatView';
import { ItemDetailView } from './components/ItemDetailView';
import { ListingCreateView } from './components/ListingCreateView';
import { MarketplaceView } from './components/MarketplaceView';
import { OnboardingView, type StudentProfile } from './components/OnboardingView';
import { ProfileView } from './components/ProfileView';
import { SafetyMapView } from './components/SafetyMapView';
import {
  FALLBACK_PREVIEW_LISTINGS,
  PRESET_ITEM_IMAGES,
  SAMPLE_LISTINGS_PAYLOAD,
} from './data/campusData';
import {
  createListing,
  deleteListing,
  fetchListings,
  seedListings,
  type Listing,
  type NewListingPayload,
} from './lib/supabase';

type AppView = 'onboarding' | 'home' | 'map' | 'create' | 'detail' | 'chat' | 'profile';

const DEFAULT_PROFILE: StudentProfile = {
  name: '김인하 학우',
  studentId: 'itc20248812',
  department: '공간정보빅데이터과',
  grade: '2학년',
  status: '재학생',
  verified: true,
  mannerScore: 4.38,
};

const INITIAL_THREADS: ChatThread[] = [
  {
    listingId: 'preview-6',
    listingTitle: '자바 프로그래밍 입문 (개정판)',
    listingPrice: 20000,
    listingCategory: '전공교재',
    listingImage: PRESET_ITEM_IMAGES[5].url,
    partnerName: '컴공 24학번 코딩꿈나무',
    spot: '7호관 1층 로비 무인택배함 앞',
    status: '약속 조율 중',
    appointmentTime: '11월 26일 (화) 12:30',
    appointmentConfirmed: true,
    messages: [
      {
        id: 'm1',
        sender: 'partner',
        text: '선배님 안녕하세요! 화요일 2교시 끝나고 7호관 로비에서 바로 직거래 가능할까요? 🙌',
        time: '오전 11:42',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '네 좋습니다! 화요일 12:30에 7호관 무인택배함 앞에서 뵐게요 :)',
        time: '오전 11:45',
      },
    ],
  },
];

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [hasEntered, setHasEntered] = useState<boolean>(() =>
    safeReadStorage('inhatc_entered', false),
  );
  const [view, setView] = useState<AppView>(() =>
    safeReadStorage('inhatc_entered', false) ? 'home' : 'onboarding',
  );
  const [profile, setProfile] = useState<StudentProfile>(() =>
    safeReadStorage('inhatc_profile', DEFAULT_PROFILE),
  );
  const [likedIds, setLikedIds] = useState<Array<string | number>>(() =>
    safeReadStorage('inhatc_likes', ['preview-2']),
  );
  const [descriptionsMap, setDescriptionsMap] = useState<Record<string, string>>(() =>
    safeReadStorage('inhatc_descriptions', {}),
  );
  const [myListingIds, setMyListingIds] = useState<Array<string | number>>(() =>
    safeReadStorage('inhatc_my_listings', []),
  );
  const [threads, setThreads] = useState<ChatThread[]>(() =>
    safeReadStorage('inhatc_threads', INITIAL_THREADS),
  );
  const [activeChatId, setActiveChatId] = useState<string | number>(
    INITIAL_THREADS[0].listingId,
  );
  const [completedTradeCount, setCompletedTradeCount] = useState<number>(() =>
    safeReadStorage('inhatc_completed_trades', 0),
  );

  const [listings, setListings] = useState<Listing[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSeeding, setIsSeeding] = useState<boolean>(false);
  const [supabaseError, setSupabaseError] = useState<string | null>(null);
  const [isUsingPreviewData, setIsUsingPreviewData] = useState<boolean>(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [selectedMapZone, setSelectedMapZone] = useState<string | undefined>(undefined);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('inhatc_entered', JSON.stringify(hasEntered));
      window.localStorage.setItem('inhatc_profile', JSON.stringify(profile));
      window.localStorage.setItem('inhatc_likes', JSON.stringify(likedIds));
      window.localStorage.setItem('inhatc_descriptions', JSON.stringify(descriptionsMap));
      window.localStorage.setItem('inhatc_my_listings', JSON.stringify(myListingIds));
      window.localStorage.setItem('inhatc_threads', JSON.stringify(threads));
      window.localStorage.setItem(
        'inhatc_completed_trades',
        JSON.stringify(completedTradeCount),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [
    hasEntered,
    profile,
    likedIds,
    descriptionsMap,
    myListingIds,
    threads,
    completedTradeCount,
  ]);

  const loadListings = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await fetchListings();
      if (error) {
        setSupabaseError(`${error.code || 'DB'}: ${error.message}`);
        setIsUsingPreviewData(true);
        setListings((prev) => (prev.length > 0 ? prev : FALLBACK_PREVIEW_LISTINGS));
      } else {
        setSupabaseError(null);
        setIsUsingPreviewData(false);
        setListings(data || []);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '네트워크 연결 오류';
      setSupabaseError(msg);
      setIsUsingPreviewData(true);
      setListings((prev) => (prev.length > 0 ? prev : FALLBACK_PREVIEW_LISTINGS));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleCompleteOnboarding = (updatedProfile: StudentProfile) => {
    setProfile(updatedProfile);
    setHasEntered(true);
    setView('home');
    showToast(`${updatedProfile.department} 재학생 인증이 완료되었습니다!`);
  };

  const handleSkipOnboarding = () => {
    setHasEntered(true);
    setView('home');
  };

  const handleToggleLike = (id: string | number) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSeedSupabase = async () => {
    setIsSeeding(true);
    const { data, error } = await seedListings(SAMPLE_LISTINGS_PAYLOAD);
    setIsSeeding(false);
    if (error) {
      setSupabaseError(`${error.code || 'DB'}: ${error.message}`);
      showToast('Supabase 권한 설정 후 다시 시도해주세요.');
      return;
    }
    setSupabaseError(null);
    setIsUsingPreviewData(false);
    if (data) {
      setListings(data);
      showToast(`인하공전 샘플 매물 ${data.length}건이 Supabase에 등록되었습니다.`);
    }
  };

  const handleCreateListing = async (
    payload: NewListingPayload,
    description: string,
  ) => {
    setIsSubmitting(true);
    const { data, error } = await createListing(payload);
    setIsSubmitting(false);

    if (error || !data) {
      const optimisticItem: Listing = {
        ...payload,
        id: `local-${Date.now()}`,
        created_at: new Date().toISOString(),
      };
      setListings((prev) => [optimisticItem, ...prev]);
      setMyListingIds((prev) => [optimisticItem.id, ...prev]);
      if (description) {
        setDescriptionsMap((prev) => ({
          ...prev,
          [String(optimisticItem.id)]: description,
        }));
      }
      setSelectedListing(optimisticItem);
      setView('detail');
      showToast(
        error
          ? 'Supabase 권한 제한으로 로컬 프리뷰에 임시 등록되었습니다.'
          : '캠퍼스 매물이 등록되었습니다.',
      );
      return;
    }

    setSupabaseError(null);
    setIsUsingPreviewData(false);
    setListings((prev) => [data, ...prev]);
    setMyListingIds((prev) => [data.id, ...prev]);
    if (description) {
      setDescriptionsMap((prev) => ({
        ...prev,
        [String(data.id)]: description,
      }));
    }
    setSelectedListing(data);
    setView('detail');
    showToast('인하공전 캠퍼스 매물이 Supabase에 등록되었습니다!');
  };

  const handleDeleteListing = async (id: string | number) => {
    if (!String(id).startsWith('local-') && !String(id).startsWith('preview-')) {
      const { error } = await deleteListing(id);
      if (error) {
        showToast(`삭제 실패: ${error.message}`);
        return;
      }
    }
    setListings((prev) => prev.filter((item) => item.id !== id));
    setMyListingIds((prev) => prev.filter((itemId) => itemId !== id));
    setSelectedListing(null);
    setView('home');
    showToast('매물이 삭제되었습니다.');
  };

  const handleSelectListing = (listing: Listing) => {
    setSelectedListing(listing);
    setView('detail');
  };

  const handleStartChat = (listing: Listing, preferredSpot?: string) => {
    const existing = threads.find((t) => t.listingId === listing.id);
    if (!existing) {
      const newThread: ChatThread = {
        listingId: listing.id,
        listingTitle: listing.title,
        listingPrice: listing.price_krw,
        listingCategory: listing.category,
        listingImage: listing.image_url,
        partnerName: listing.seller_name,
        spot: preferredSpot || listing.campus_zone,
        status: '약속 조율 중',
        appointmentTime: '화요일 점심 공강 12:30',
        appointmentConfirmed: false,
        messages: [
          {
            id: `init-${Date.now()}`,
            sender: 'partner',
            text: `안녕하세요! '${listing.title}' 관심 있으신가요? ${
              preferredSpot || listing.campus_zone
            }에서 공강 시간에 직거래 가능합니다.`,
            time: new Date().toLocaleTimeString('ko-KR', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ],
      };
      setThreads((prev) => [newThread, ...prev]);
    } else if (preferredSpot) {
      setThreads((prev) =>
        prev.map((t) =>
          t.listingId === listing.id ? { ...t, spot: preferredSpot } : t,
        ),
      );
    }

    setActiveChatId(listing.id);
    setView('chat');
  };

  const handleSendMessage = (listingId: string | number, text: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setThreads((prev) =>
      prev.map((thread) =>
        thread.listingId === listingId
          ? {
              ...thread,
              messages: [
                ...thread.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: 'me',
                  text,
                  time: nowTime,
                },
              ],
            }
          : thread,
      ),
    );
  };

  const handleConfirmAppointment = (
    listingId: string | number,
    timeLabel: string,
    spotLabel: string,
  ) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setThreads((prev) =>
      prev.map((thread) =>
        thread.listingId === listingId
          ? {
              ...thread,
              spot: spotLabel,
              appointmentTime: timeLabel,
              appointmentConfirmed: true,
              messages: [
                ...thread.messages,
                {
                  id: `prop-${Date.now()}`,
                  sender: 'me',
                  text: `📅 [공강 직거래 제안] ${timeLabel} · ${spotLabel}에서 뵐게요!`,
                  time: nowTime,
                },
              ],
            }
          : thread,
      ),
    );
    showToast(`${timeLabel} 직거래 약속이 확정되었습니다.`);
  };

  const handleCompleteTrade = (listingId: string | number) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.listingId === listingId ? { ...t, status: '거래 완료' } : t,
      ),
    );
    setCompletedTradeCount((c) => c + 1);
    setProfile((prev) => ({
      ...prev,
      mannerScore: Math.min(4.5, Number((prev.mannerScore + 0.02).toFixed(2))),
    }));
    showToast('거래가 완료되어 매너학점이 상승했습니다!');
  };

  const unreadCount = useMemo(
    () => threads.filter((t) => t.status === '약속 조율 중').length,
    [threads],
  );

  if (view === 'onboarding') {
    return (
      <OnboardingView
        profile={profile}
        onCompleteVerification={handleCompleteOnboarding}
        onSkip={handleSkipOnboarding}
      />
    );
  }

  const showMobileBottomBar = view !== 'detail' && view !== 'create';

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-slate-900 flex">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200/80 z-30">
        <div className="p-5 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#3325D3] text-white flex items-center justify-center shrink-0 shadow-sm">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-slate-900 truncate">
              인하공전 마켓
            </div>
            <div className="text-[11px] font-semibold text-[#3325D3] truncate">
              InhaTC Campus
            </div>
          </div>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={() => setView('create')}
            className="w-full h-11 rounded-xl bg-[#FF5A2B] hover:bg-[#EA4D20] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(255,90,43,0.24)] transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>물건 등록하기</span>
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {[
            { id: 'home' as const, label: '홈 마켓', icon: Store },
            { id: 'map' as const, label: '캠퍼스 안전지도', icon: MapIcon },
            {
              id: 'chat' as const,
              label: '공강 채팅',
              icon: MessageSquare,
              badge: unreadCount,
            },
            { id: 'profile' as const, label: '마이 학점', icon: UserCheck },
          ].map((nav) => {
            const Icon = nav.icon;
            const isActive =
              view === nav.id || (view === 'detail' && nav.id === 'home');
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setView(nav.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-bold transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-[#F4F5FF] text-[#3325D3]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{nav.label}</span>
                </span>
                {nav.badge ? (
                  <span className="px-2 py-0.5 rounded-full bg-[#FF5A2B] text-white text-[11px] font-bold tabular-nums">
                    {nav.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Verified Student Pill in Sidebar Footer */}
        <div className="p-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setView('onboarding')}
            className="w-full text-left rounded-2xl bg-[#F7F8FA] hover:bg-indigo-50/70 p-3 flex items-center gap-3 transition-colors"
          >
            <div className="w-9 h-9 rounded-full bg-[#3325D3] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              {profile.name.slice(0, 2)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="text-xs font-bold text-slate-900 truncate">
                  {profile.name}
                </span>
                <BadgeCheck className="w-3.5 h-3.5 text-[#3325D3] shrink-0" />
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {profile.department} {profile.grade}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Bar (Mobile Compact Header + Desktop Context Bar) */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200/80 h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="md:hidden w-8 h-8 rounded-lg bg-[#3325D3] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <button
              type="button"
              onClick={() => setView('home')}
              className="text-left min-w-0"
            >
              <span className="text-sm sm:text-base font-extrabold text-slate-900 truncate block">
                {view === 'home' && '인하공전 캠퍼스 Home'}
                {view === 'map' && '용현캠퍼스 안전지도'}
                {view === 'create' && '캠퍼스 물건 등록'}
                {view === 'detail' && '매물 상세 정보'}
                {view === 'chat' && '공강 매칭 채팅'}
                {view === 'profile' && 'Profile Credits'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowNotifications((v) => !v)}
              aria-label="알림 보기"
              className="relative w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF5A2B]" />
            </button>
            <button
              type="button"
              onClick={() => setView('profile')}
              aria-label="내 프로필 및 매너학점"
              className="w-9 h-9 rounded-full bg-[#3325D3] text-white text-xs font-extrabold flex items-center justify-center"
            >
              {profile.name.slice(0, 2)}
            </button>
          </div>
        </header>

        {/* Notifications Popover */}
        {showNotifications && (
          <div className="fixed top-16 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-slate-200 shadow-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                캠퍼스 거래 알림
              </span>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#F4F5FF] text-slate-800">
                <strong className="text-[#3325D3]">공강 매칭 완료</strong> · 화요일
                12:30 7호관 로비 직거래 약속이 예정되어 있습니다.
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 text-slate-700">
                <strong>매너학점 갱신</strong> · 현재 4.38 / 4.5 (상위 4% A+ 우수학우)
              </div>
            </div>
          </div>
        )}

        {/* Active View Workspace */}
        <main
          className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 ${
            showMobileBottomBar ? 'pb-24 md:pb-8' : ''
          }`}
        >
          {view === 'home' && (
            <MarketplaceView
              listings={listings}
              isLoading={isLoading}
              supabaseError={supabaseError}
              isUsingPreviewData={isUsingPreviewData}
              likedIds={likedIds}
              onToggleLike={handleToggleLike}
              onSelectListing={handleSelectListing}
              onStartChat={(item) => handleStartChat(item)}
              onRefresh={loadListings}
              onSeedSupabase={handleSeedSupabase}
              isSeeding={isSeeding}
              onOpenSafetyMap={() => {
                setSelectedMapZone(undefined);
                setView('map');
              }}
            />
          )}

          {view === 'map' && (
            <SafetyMapView
              listings={listings}
              initialZoneId={selectedMapZone}
              onSelectListing={handleSelectListing}
            />
          )}

          {view === 'create' && (
            <ListingCreateView
              profile={profile}
              isSubmitting={isSubmitting}
              onCancel={() => setView('home')}
              onSubmit={handleCreateListing}
            />
          )}

          {view === 'detail' && selectedListing && (
            <ItemDetailView
              listing={selectedListing}
              description={descriptionsMap[String(selectedListing.id)]}
              isLiked={likedIds.includes(selectedListing.id)}
              isOwner={
                myListingIds.includes(selectedListing.id) ||
                selectedListing.seller_name.includes(profile.department.replace('과', ''))
              }
              onToggleLike={handleToggleLike}
              onBack={() => setView('home')}
              onStartChat={handleStartChat}
              onOpenSafetyMap={(zoneId) => {
                setSelectedMapZone(zoneId);
                setView('map');
              }}
              onDeleteListing={handleDeleteListing}
            />
          )}

          {view === 'chat' && (
            <ChatView
              threads={threads}
              activeListingId={activeChatId}
              onSelectThread={setActiveChatId}
              onSendMessage={handleSendMessage}
              onConfirmAppointment={handleConfirmAppointment}
              onCompleteTrade={handleCompleteTrade}
              onOpenSafetyMap={(zoneId) => {
                setSelectedMapZone(zoneId);
                setView('map');
              }}
              onCloseMobile={() => setView('home')}
              onOpenListingById={(id) => {
                const found = listings.find((l) => l.id === id);
                if (found) {
                  setSelectedListing(found);
                  setView('detail');
                }
              }}
            />
          )}

          {view === 'profile' && (
            <ProfileView
              profile={profile}
              listings={listings}
              likedIds={likedIds}
              completedTradeCount={completedTradeCount}
              onUpdateProfile={setProfile}
              onSelectListing={handleSelectListing}
              onOpenOnboarding={() => setView('onboarding')}
            />
          )}
        </main>
      </div>

      {/* Mobile Fixed 5-Tab Bottom Navigation Bar */}
      {showMobileBottomBar && (
        <nav
          aria-label="모바일 하단 내비게이션"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 grid grid-cols-5 items-center"
        >
          <button
            type="button"
            onClick={() => setView('home')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              view === 'home' ? 'text-[#3325D3]' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">홈</span>
          </button>

          <button
            type="button"
            onClick={() => setView('map')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              view === 'map' ? 'text-[#3325D3]' : 'text-slate-500'
            }`}
          >
            <MapIcon className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">안전지도</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => setView('create')}
              aria-label="물건 등록하기"
              className="-mt-5 w-13 h-13 rounded-full bg-[#FF5A2B] hover:bg-[#EA4D20] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(255,90,43,0.38)] border-4 border-white active:scale-95 transition-transform"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setView('chat')}
            className={`relative flex flex-col items-center justify-center min-h-[44px] ${
              view === 'chat' ? 'text-[#3325D3]' : 'text-slate-500'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-4 px-1.5 min-w-[16px] h-4 rounded-full bg-[#FF5A2B] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
            <span className="text-[10px] font-bold mt-0.5">공강채팅</span>
          </button>

          <button
            type="button"
            onClick={() => setView('profile')}
            className={`flex flex-col items-center justify-center min-h-[44px] ${
              view === 'profile' ? 'text-[#3325D3]' : 'text-slate-500'
            }`}
          >
            <GraduationCap className="w-5 h-5" />
            <span className="text-[10px] font-bold mt-0.5">마이학점</span>
          </button>
        </nav>
      )}

      {/* Non-blocking Toast Banner */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
}
