import { useRef, useState } from 'react';
import {
  Barcode,
  Building2,
  Camera,
  CheckCircle2,
  Leaf,
  PlusCircle,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_CATEGORIES,
  CAMPUS_ZONES,
  PRESET_ITEM_IMAGES,
  URGENCY_PRESETS,
} from '../data/campusData';
import type { NewListingPayload } from '../lib/supabase';
import { ListingImage } from './ListingImage';
import type { StudentProfile } from './OnboardingView';

interface ListingCreateViewProps {
  profile: StudentProfile;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (payload: NewListingPayload, description: string) => Promise<void>;
}

const QUICK_PHRASES = [
  '필기 없음 ✨',
  '작동 확인 완료 ✅',
  '세탁 완료 🧺',
  '부속품 풀세트 📦',
];

export function ListingCreateView({
  profile,
  isSubmitting,
  onCancel,
  onSubmit,
}: ListingCreateViewProps) {
  const defaultSeller = `${profile.department.replace('과', '')} ${
    profile.studentId.slice(3, 5) || '23'
  }학번`;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('전공교재');
  const [priceText, setPriceText] = useState('20000');
  const [sellerName, setSellerName] = useState(defaultSeller);
  const [campusZone, setCampusZone] = useState(CAMPUS_ZONES[0].id);
  const [urgencyBadge, setUrgencyBadge] = useState('A+ 필기포함');
  const [imageUrl, setImageUrl] = useState<string>(PRESET_ITEM_IMAGES[5].url);
  const [customUrlInput, setCustomUrlInput] = useState('');
  const [description, setDescription] = useState(
    '컴퓨터정보과 1학년 전공 필수 교재입니다. 필기 전혀 없고 실습 코드 예제 수록되어 있어요. 7호관이나 학관에서 공강 시간에 직거래해요!',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const numericPrice = Math.max(0, Number(priceText.replace(/\D/g, '')) || 0);

  const handleIsbnAutofill = () => {
    setTitle('컴퓨터정보과 파이썬 프로그래밍 교재 (거의 새것)');
    setCategory('전공교재');
    setPriceText('20000');
    setUrgencyBadge('필기 없음');
    setImageUrl(PRESET_ITEM_IMAGES[5].url);
    setDescription(
      'ISBN 979-11-5664-521-4 · 컴퓨터정보과 1학년 전공 필수 교재입니다. 밑줄/필기 전혀 없고 실습 코드 예제 수록되어 있어요. 7호관 로비나 학관에서 공강 시간에 직거래해요!',
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhrase = (phrase: string) => {
    setDescription((prev) =>
      prev.includes(phrase) ? prev : `${prev.trim()}\n${phrase}`.trim(),
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('글 제목을 입력해주세요.');
      return;
    }
    if (!sellerName.trim()) {
      setErrorMsg('판매자 학과/학번 정보를 입력해주세요.');
      return;
    }

    setErrorMsg(null);
    await onSubmit(
      {
        title: title.trim(),
        price_krw: numericPrice,
        category,
        seller_name: sellerName.trim(),
        campus_zone: campusZone,
        urgency_badge: urgencyBadge.trim() || null,
        image_url: customUrlInput.trim() || imageUrl || null,
      },
      description.trim(),
    );
  };

  return (
    <div className="max-w-4xl mx-auto pb-8">
      {/* Top Modal Header */}
      <div className="flex items-center justify-between mb-4 bg-white rounded-2xl border border-slate-200/80 px-4 py-3">
        <button
          type="button"
          onClick={onCancel}
          aria-label="등록 닫기"
          className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700"
        >
          <X className="w-5 h-5" />
        </button>
        <h2 className="text-base font-extrabold text-slate-900">캠퍼스 물건 등록</h2>
        <button
          type="button"
          onClick={handleIsbnAutofill}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 text-[#3325D3] text-xs font-bold hover:bg-indigo-100 transition-colors whitespace-nowrap"
        >
          <Barcode className="w-3.5 h-3.5" />
          <span>ISBN 자동완성</span>
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Tip, Photo, Title, Category, Price */}
        <div className="lg:col-span-7 space-y-4">
          {/* Tip Banner */}
          <div className="rounded-2xl bg-[#F4F5FF] border border-indigo-100 p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-indigo-100 text-[#3325D3] flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="text-[#3325D3] block mb-0.5">
                포장·택배 스트레스 제로!
              </strong>
              우리 과 후배에게 5분 공강에 바로 전달하고, 따뜻한 캠퍼스 매너 학점을 높여보세요.
            </div>
          </div>

          {/* Photo Registration */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900">
                사진 등록 <span className="text-[#3325D3] text-xs ml-1">대표사진 선택</span>
              </label>
              <span className="text-[11px] text-slate-500">직접 업로드 또는 캠퍼스 프리셋</span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-20 h-20 rounded-xl bg-[#F3F4F8] border border-dashed border-slate-300 hover:border-[#3325D3] flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-[#3325D3] shrink-0 transition-colors"
              >
                <Camera className="w-5 h-5" />
                <span className="text-[11px] font-semibold">사진 추가</span>
              </button>

              {PRESET_ITEM_IMAGES.map((preset) => {
                const selected = !customUrlInput && imageUrl === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setCustomUrlInput('');
                      setImageUrl(preset.url);
                    }}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      selected ? 'border-[#3325D3] ring-2 ring-[#3325D3]/20' : 'border-transparent'
                    }`}
                  >
                    <ListingImage src={preset.url} alt={preset.label} category={category} />
                    {selected && (
                      <span className="absolute bottom-0 inset-x-0 bg-[#3325D3] text-white text-[10px] font-bold py-0.5 text-center">
                        대표사진
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <input
              type="url"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="또는 외부 이미지 URL 직접 입력 (선택사항: https://...)"
              className="w-full h-10 rounded-xl bg-[#F3F4F8] px-3.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
            />
          </div>

          {/* Title & Category & Price */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                글 제목 *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 컴퓨터정보과 파이썬 프로그래밍 교재 (거의 새것)"
                className="w-full h-12 rounded-xl bg-[#F3F4F8] px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-700">카테고리 *</label>
                <span className="text-[11px] font-semibold text-emerald-700">
                  인하공전 전용 분류
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {CAMPUS_CATEGORIES.filter((c) => c.id !== '전체').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.id);
                      if (cat.id === '공강나눔') setPriceText('0');
                    }}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-colors min-h-[38px] ${
                      category === cat.id
                        ? 'bg-[#3325D3] text-white'
                        : 'bg-[#F3F4F8] text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">판매 가격 *</label>
                <button
                  type="button"
                  onClick={() => {
                    setPriceText('0');
                    setUrgencyBadge('후배 나눔');
                  }}
                  className="text-xs font-bold text-[#3325D3] hover:underline"
                >
                  0원 나눔 (후배 물려주기)
                </button>
              </div>
              <div className="flex items-center bg-[#F3F4F8] rounded-xl px-4 h-12 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#3325D3]/20">
                <span className="text-base font-extrabold text-[#3325D3] mr-2">₩</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={priceText}
                  onChange={(e) => setPriceText(e.target.value.replace(/\D/g, ''))}
                  placeholder="20000"
                  className="w-full bg-transparent text-base font-bold text-slate-900 font-mono tabular-nums focus:outline-none"
                />
              </div>
              <div className="mt-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70 px-3.5 py-2.5 flex items-center gap-2 text-xs text-emerald-800 font-medium">
                <Leaf className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  인하공전 최근 거래가 분석: <strong className="tabular-nums">₩18,000 ~ ₩22,000</strong>{' '}
                  (적정가로 빠른 거래 예상)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  판매자 학과/학번 *
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder="예: 공간정보 23학번"
                  className="w-full h-11 rounded-xl bg-[#F3F4F8] px-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  강조 배지 (선택)
                </label>
                <input
                  type="text"
                  value={urgencyBadge}
                  onChange={(e) => setUrgencyBadge(e.target.value)}
                  placeholder="예: A+ 필기포함"
                  className="w-full h-11 rounded-xl bg-[#F3F4F8] px-3.5 text-sm font-medium text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {URGENCY_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setUrgencyBadge(preset)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                    urgencyBadge === preset
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Description, Safe Zone Selector, Submit */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">자세한 설명</label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {description.length} / 1000자
              </span>
            </div>
            <textarea
              rows={5}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-[#F3F4F8] p-3.5 text-sm text-slate-900 leading-relaxed focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#3325D3]/20"
            />
            <div>
              <p className="text-[11px] font-semibold text-slate-500 mb-2">
                자주 쓰는 문구 원터치 추가:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PHRASES.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => handleAddPhrase(phrase)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F3F4F8] hover:bg-indigo-50 text-xs font-medium text-slate-700 hover:text-[#3325D3] transition-colors"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Campus Safe Zone Selector */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#3325D3]" />
              <h3 className="text-sm font-bold text-slate-900">
                인하공전 직거래 안심 장소 *
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              학우들이 안전하게 만날 수 있는 캠퍼스 스팟을 선택하세요
            </p>
            <div className="space-y-2">
              {CAMPUS_ZONES.map((zone) => {
                const isSelected = campusZone === zone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setCampusZone(zone.id)}
                    className={`w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                      isSelected
                        ? 'bg-[#F4F5FF] border-[#3325D3]'
                        : 'bg-[#F8F9FB] border-transparent hover:border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#3325D3] text-white'
                            : 'bg-white text-slate-500 border border-slate-200'
                        }`}
                      >
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {zone.shortTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {zone.subtitle}
                        </div>
                      </div>
                    </div>
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        isSelected ? 'text-[#3325D3]' : 'text-slate-200'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-13 rounded-2xl bg-[#3325D3] hover:bg-[#281CB0] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_8px_20px_rgba(51,37,211,0.28)] transition-colors"
          >
            <PlusCircle className="w-5 h-5" />
            <span>
              {isSubmitting ? 'Supabase에 등록 중...' : '인하공전 캠퍼스에 등록하기'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
