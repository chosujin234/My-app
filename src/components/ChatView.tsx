import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Calendar,
  CalendarCheck2,
  Check,
  Clock,
  MapPin,
  Navigation,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatKRW } from '../data/campusData';
import type { Listing } from '../lib/supabase';
import { ListingImage } from './ListingImage';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'partner';
  text: string;
  time: string;
}

export interface ChatThread {
  listingId: string | number;
  listingTitle: string;
  listingPrice: number;
  listingCategory: string;
  listingImage: string | null;
  partnerName: string;
  spot: string;
  status: '약속 조율 중' | '거래 완료';
  appointmentTime: string;
  appointmentConfirmed: boolean;
  messages: ChatMessage[];
}

interface ChatViewProps {
  threads: ChatThread[];
  activeListingId: string | number;
  onSelectThread: (listingId: string | number) => void;
  onSendMessage: (listingId: string | number, text: string) => void;
  onConfirmAppointment: (
    listingId: string | number,
    timeLabel: string,
    spotLabel: string,
  ) => void;
  onCompleteTrade: (listingId: string | number) => void;
  onOpenSafetyMap: (zoneId: string) => void;
  onCloseMobile?: () => void;
  onOpenListingById?: (listingId: string | number) => void;
}

const QUICK_REPLIES = [
  '지금 도착했어요! 📍',
  '5분 정도 늦을 것 같아요 ㅠㅠ 🏃',
  '7호관 로비 도착',
];

export function ChatView({
  threads,
  activeListingId,
  onSelectThread,
  onSendMessage,
  onConfirmAppointment,
  onCompleteTrade,
  onOpenSafetyMap,
  onCloseMobile,
  onOpenListingById,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [showMobileThreadList, setShowMobileThreadList] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeThread =
    threads.find((t) => t.listingId === activeListingId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length]);

  if (!activeThread) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2">
        <p className="text-base font-bold text-slate-900">진행 중인 공강 채팅이 없습니다</p>
        <p className="text-sm text-slate-500">
          캠퍼스 매물에서 채팅하기를 눌러 학우와 공강 직거래를 시작해보세요.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(activeThread.listingId, draft.trim());
    setDraft('');
  };

  const handleProposeSlot = (timeLabel: string, spotLabel: string) => {
    onConfirmAppointment(activeThread.listingId, timeLabel, spotLabel);
  };

  const handleRegisterCalendar = () => {
    setCalendarSaved(true);
    setTimeout(() => setCalendarSaved(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
      {/* Desktop Conversation List Sidebar */}
      <aside className="hidden lg:block lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">공강 채팅 목록</h2>
          <span className="text-xs font-bold text-[#3325D3] tabular-nums">
            {threads.length}개
          </span>
        </div>
        <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
          {threads.map((thread) => {
            const isSelected = thread.listingId === activeThread.listingId;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.listingId}
                type="button"
                onClick={() => onSelectThread(thread.listingId)}
                className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                  isSelected ? 'bg-[#F4F5FF]' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ListingImage
                    src={thread.listingImage}
                    alt={thread.listingTitle}
                    category={thread.listingCategory}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {thread.partnerName}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                      {lastMsg?.time || ''}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-[#3325D3] truncate mt-0.5">
                    {thread.listingTitle}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {lastMsg?.text || '대화를 시작해보세요'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Active Chat Room */}
      <section className="lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-[0_2px_14px_rgba(15,23,42,0.03)] flex flex-col">
        {/* Chat Top Header */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="채팅 닫기"
                className="lg:hidden w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-base font-extrabold text-slate-900">Campus Chat</h2>
            <button
              type="button"
              onClick={() => setShowMobileThreadList((v) => !v)}
              className="lg:hidden px-2.5 py-1 rounded-lg bg-slate-100 text-[11px] font-bold text-slate-700"
            >
              대화방 ({threads.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => onCompleteTrade(activeThread.listingId)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              activeThread.status === '거래 완료'
                ? 'bg-emerald-50 text-emerald-700'
                : 'text-[#3325D3] hover:bg-indigo-50'
            }`}
          >
            {activeThread.status === '거래 완료' ? '✓ 거래완료됨' : '완료'}
          </button>
        </div>

        {/* Mobile Thread Switcher Drawer */}
        {showMobileThreadList && (
          <div className="lg:hidden border-b border-slate-200 bg-slate-50 p-3 space-y-1.5 max-h-52 overflow-y-auto">
            {threads.map((t) => (
              <button
                key={t.listingId}
                type="button"
                onClick={() => {
                  onSelectThread(t.listingId);
                  setShowMobileThreadList(false);
                }}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between ${
                  t.listingId === activeThread.listingId
                    ? 'bg-[#3325D3] text-white font-bold'
                    : 'bg-white text-slate-700'
                }`}
              >
                <span className="truncate">{t.listingTitle}</span>
                <span className="ml-2 shrink-0 opacity-80">{t.partnerName}</span>
              </button>
            ))}
          </div>
        )}

        {/* Product Summary Strip */}
        <div className="p-4 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div
              onClick={() => onOpenListingById?.(activeThread.listingId)}
              className="flex items-center gap-3 min-w-0 cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                <ListingImage
                  src={activeThread.listingImage}
                  alt={activeThread.listingTitle}
                  category={activeThread.listingCategory}
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span
                    className={`px-2 py-0.5 rounded-md font-bold ${
                      activeThread.status === '거래 완료'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-[#FFF2EE] text-[#FF5A2B]'
                    }`}
                  >
                    {activeThread.status}
                  </span>
                  <span className="text-slate-500 truncate">{activeThread.partnerName}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 truncate mt-0.5">
                  {activeThread.listingTitle}
                </div>
                <div className="text-sm font-extrabold text-[#FF5A2B] tabular-nums">
                  {formatKRW(activeThread.listingPrice)}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCompleteTrade(activeThread.listingId)}
              disabled={activeThread.status === '거래 완료'}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
                activeThread.status === '거래 완료'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#F3F4F8] hover:bg-slate-200 text-slate-800'
              }`}
            >
              {activeThread.status === '거래 완료' ? '거래 완료됨' : '거래 완료하기'}
            </button>
          </div>

          <div className="rounded-xl bg-[#F4F5FF] px-3.5 py-2 flex items-center gap-2 text-[11px] font-semibold text-[#3325D3]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span className="truncate">
              안심 거래: 물품 인수 확인 전까지 안전페이로 대금이 안전하게 보호됩니다
            </span>
          </div>
        </div>

        {/* Chat Stream Body */}
        <div className="p-4 sm:p-5 bg-[#F8F9FB] space-y-4 max-h-[560px] overflow-y-auto">
          {/* InhaTC Free-Period Matching Scheduler */}
          <div className="bg-white rounded-2xl border border-indigo-100 p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                <Clock className="w-4 h-4 text-[#3325D3]" />
                <span>인하공전 공강 매칭 스케줄러</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3325D3] bg-indigo-50 px-2.5 py-1 rounded-full">
                <BadgeCheck className="w-3.5 h-3.5" />
                인증 매칭
              </span>
            </div>

            <p className="text-xs text-slate-500">
              서로 겹치는 시간표 공강 시간을 스마트하게 찾았어요!
            </p>

            {/* Best Match Card */}
            <div className="rounded-xl border border-[#FFDCD2] bg-[#FFFBF9] p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-[#FF5A2B] text-white text-[10px] font-extrabold">
                  BEST MATCH
                </span>
                <span className="font-bold text-slate-900">화요일 점심 공강</span>
                <span className="font-bold text-[#FF5A2B] font-mono tabular-nums">
                  12:20 - 13:00 (40분)
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-[#FF5A2B] shrink-0" />
                <span>{activeThread.spot} (무인택배함 앞)</span>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleProposeSlot('11월 26일 (화) 12:30', activeThread.spot)
                }
                className="w-full h-10 rounded-xl bg-[#FF5A2B] hover:bg-[#EA4D20] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>이 시간으로 제안하기</span>
              </button>
            </div>

            {/* Alternative Time Slot */}
            <div className="rounded-xl bg-[#F7F8FA] px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="text-xs">
                <div className="font-bold text-slate-800">
                  목요일 4교시 후{' '}
                  <span className="text-slate-500 font-mono tabular-nums">
                    15:00 - 15:30
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  학생회관 광장 벤치 앞
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleProposeSlot('11월 28일 (목) 15:10', '학생회관 1층 안심존')
                }
                className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#3325D3] text-xs font-bold text-slate-700 whitespace-nowrap"
              >
                대안 선택
              </button>
            </div>
          </div>

          {/* Date Pill */}
          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-slate-200/70 text-[11px] font-semibold text-slate-600">
              오늘 · 용현캠퍼스 공강 채팅
            </span>
          </div>

          {/* Chat Messages */}
          <div className="space-y-3">
            {activeThread.messages.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  {!isMe && (
                    <span className="text-[11px] font-bold text-slate-600 mb-1 ml-1">
                      {activeThread.partnerName}
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      isMe
                        ? 'bg-[#3325D3] text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200/70 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-400 px-1 tabular-nums">
                    {isMe && <span className="font-bold text-[#3325D3]">읽음 1</span>}
                    <span>{msg.time}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Confirmed Appointment Card */}
          {activeThread.appointmentConfirmed && (
            <div className="bg-white rounded-2xl border border-emerald-200 p-4 space-y-3 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <CalendarCheck2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">
                      직거래 약속 확정
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-700">
                      양측 모두 수락 완료 ✓
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#3325D3] text-[11px] font-bold">
                  D-Day
                </span>
              </div>

              <div className="rounded-xl bg-[#F7F8FA] p-3 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="tabular-nums">{activeThread.appointmentTime}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-[#FF5A2B] shrink-0" />
                  <span>인하공전 {activeThread.spot}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRegisterCalendar}
                  className="h-10 rounded-xl bg-[#F3F4F8] hover:bg-slate-200 text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5"
                >
                  {calendarSaved ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>캘린더 등록됨</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>캘린더 등록</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSafetyMap(activeThread.spot)}
                  className="h-10 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-xs font-bold text-[#3325D3] flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>길찾기 (캠퍼스 지도)</span>
                </button>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Reply Chips & Message Input */}
        <div className="p-3 sm:p-4 bg-white border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onSendMessage(activeThread.listingId, chip)}
                className="px-3 py-1.5 rounded-full bg-[#F3F4F8] hover:bg-indigo-50 text-xs font-medium text-slate-700 hover:text-[#3325D3] whitespace-nowrap shrink-0 transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="메시지를 입력하세요..."
              className="flex-1 h-11 rounded-full bg-[#F3F4F8] px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
            />
            <button
              type="submit"
              aria-label="메시지 전송"
              className="w-11 h-11 rounded-full bg-[#3325D3] hover:bg-[#281CB0] text-white flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
