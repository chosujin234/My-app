import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ChevronRight,
  Lock,
  Mail,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { CAMPUS_DEPARTMENTS } from '../data/campusData';

export interface StudentProfile {
  name: string;
  studentId: string;
  department: string;
  grade: string;
  status: string;
  verified: boolean;
  mannerScore: number;
}

interface OnboardingViewProps {
  profile: StudentProfile;
  onCompleteVerification: (updated: StudentProfile) => void;
  onSkip: () => void;
}

export function OnboardingView({
  profile,
  onCompleteVerification,
  onSkip,
}: OnboardingViewProps) {
  const [authMethod, setAuthMethod] = useState<'webmail' | 'ocr'>('webmail');
  const [studentId, setStudentId] = useState(profile.studentId || 'itc20248812');
  const [department, setDepartment] = useState(profile.department || '공간정보빅데이터과');
  const [grade, setGrade] = useState(profile.grade || '2학년');
  const [status, setStatus] = useState(profile.status || '재학생');
  const [mailSent, setMailSent] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(168);
  const [otp, setOtp] = useState<string[]>(['7', '3', '9', '4', '', '']);
  const [ocrScanned, setOcrScanned] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (!mailSent || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mailSent, secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSendMail = () => {
    if (!studentId.trim()) {
      setErrorMsg('인하공전 포털 학번 아이디를 입력해주세요.');
      return;
    }
    setErrorMsg(null);
    setMailSent(true);
    setSecondsLeft(168);
    setOtp(['7', '3', '9', '4', '8', '2']);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleSubmit = () => {
    if (authMethod === 'webmail') {
      if (!studentId.trim()) {
        setErrorMsg('학번 계정을 입력해주세요.');
        return;
      }
      if (otp.some((d) => !d)) {
        setErrorMsg('인증번호 6자리를 모두 입력해주세요. (메일 발송 시 자동 입력됩니다)');
        return;
      }
    } else if (!ocrScanned) {
      setErrorMsg('모바일 학생증 스캔을 먼저 진행해주세요.');
      return;
    }

    setErrorMsg(null);
    onCompleteVerification({
      ...profile,
      studentId: studentId.trim(),
      department,
      grade,
      status,
      verified: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] py-6 px-4 sm:px-6 lg:py-12">
      <div className="max-w-5xl mx-auto">
        {/* Top intro header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3325D3] mb-2">
            <BadgeCheck className="w-4 h-4" />
            <span>인하공전 학생 전용 플랫폼</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            인하공전 마켓
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            100% 인하공전 학우 인증 캠퍼스 안심 직거래
          </p>
        </div>

        {/* Responsive 2-col layout on desktop, clean single-col stack on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Hero Safe Zone & Guarantees */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl bg-gradient-to-br from-[#3B28E0] via-[#4532E8] to-[#5D48F7] text-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(51,37,211,0.22)] relative overflow-hidden">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-indigo-100/90 mb-2">
                CAMPUS SAFE ZONE
              </div>
              <h2 className="text-xl sm:text-2xl font-bold leading-snug mb-2">
                용현 캠퍼스 안심 거래존
              </h2>
              <p className="text-sm text-indigo-100 leading-relaxed mb-5">
                항공운항과 실습복부터 공학용 계산기까지
                <br />
                학우끼리 믿고 거래해요
              </p>

              <div className="flex items-center gap-2.5 pt-2 border-t border-white/15">
                <div className="flex -space-x-1.5">
                  <span className="w-6 h-6 rounded-full bg-emerald-400 border-2 border-[#4532E8] flex items-center justify-center text-[10px] font-bold text-slate-900">
                    항
                  </span>
                  <span className="w-6 h-6 rounded-full bg-amber-300 border-2 border-[#4532E8] flex items-center justify-center text-[10px] font-bold text-slate-900">
                    컴
                  </span>
                  <span className="w-6 h-6 rounded-full bg-white border-2 border-[#4532E8] flex items-center justify-center text-[10px] font-bold text-[#3325D3]">
                    ✓
                  </span>
                </div>
                <span className="text-xs font-medium text-indigo-50 tabular-nums">
                  실시간 인하공전 82% 재학생 활동 중
                </span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#3325D3] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-sm text-slate-700">
                  현재 <strong className="text-[#3325D3] tabular-nums">5,240명</strong> 학우 인증
                  완료 <span className="text-slate-500">(재학생의 82%)</span>
                </div>
              </div>
              <span className="text-xs font-bold text-[#3325D3] whitespace-nowrap shrink-0">
                인증률 1위
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">안심 구역 보증</span>
                    <span className="text-xs font-semibold text-emerald-700">외부인 0% 차단</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    포털 학사 연동 및 본인 명의 계정만 허용
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPolicyModal(true)}
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#3325D3] hover:underline whitespace-nowrap shrink-0 min-h-[40px] px-2"
              >
                정책 보기
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right column: Interactive Verification Flow */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-[0_2px_16px_rgba(15,23,42,0.04)]">
              <div className="mb-5">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                  인하공업전문대학 캠퍼스 인증
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
                  재학생 신원 확인이 완료된 학우만 거래에 참여할 수 있어 사기와 노쇼 걱정이 없습니다.
                </p>
                <div className="mt-3 space-y-1.5 text-xs sm:text-sm text-slate-700">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#3325D3] shrink-0" />
                    <span>현재 인하공전 학우 5,240명 인증 완료 (재학생 82%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#3325D3] shrink-0" />
                    <span>외부인 출입 및 허위 매물 원천 차단</span>
                  </div>
                </div>
              </div>

              {/* Segmented Auth Mode Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => setAuthMethod('webmail')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                    authMethod === 'webmail'
                      ? 'bg-white text-[#3325D3] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>웹메일 (@itc.ac.kr)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod('ocr')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap ${
                    authMethod === 'ocr'
                      ? 'bg-white text-[#3325D3] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Camera className="w-4 h-4 shrink-0" />
                  <span>모바일 학생증 OCR</span>
                </button>
              </div>

              {authMethod === 'webmail' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      학번 계정
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 flex items-center bg-[#F3F4F8] rounded-xl px-3.5 border border-transparent focus-within:border-[#3325D3] focus-within:bg-white transition-colors min-h-[48px]">
                        <input
                          type="text"
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          placeholder="itc20248812"
                          className="w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none font-mono"
                        />
                        <span className="text-xs font-semibold text-[#3325D3] whitespace-nowrap ml-2">
                          @itc.ac.kr
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleSendMail}
                        className="px-4 py-2.5 rounded-xl bg-[#FF5A2B] hover:bg-[#EA4D20] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[48px]"
                      >
                        {mailSent ? '재발송' : '메일 발송'}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      인하공전 포털 로그인 아이디를 입력해주세요
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700">
                        인증번호 6자리
                      </label>
                      <span className="text-xs font-bold text-[#FF5A2B] font-mono tabular-nums">
                        {formatTimer(secondsLeft)}
                      </span>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {otp.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => {
                            otpRefs.current[idx] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          placeholder="•"
                          className="h-12 rounded-xl bg-[#F3F4F8] border border-slate-200/80 text-center text-lg font-bold text-slate-900 font-mono tabular-nums focus:outline-none focus:border-[#3325D3] focus:bg-white"
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[11px] text-slate-500">
                        웹메일(@itc.ac.kr)로 전송된 6자리 코드를 입력하세요
                      </span>
                      <button
                        type="button"
                        onClick={handleSendMail}
                        className="text-[11px] font-semibold text-[#3325D3] hover:underline whitespace-nowrap shrink-0"
                      >
                        인증번호 자동채움
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/40 p-5 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm text-[#3325D3] flex items-center justify-center mx-auto">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      인하공업전문대학 모바일 학생증 인식
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      헤이영 캠퍼스 앱의 모바일 학생증 화면을 업로드하면 즉시 학과/학번을 확인합니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOcrScanned(true)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-colors min-h-[44px] ${
                      ocrScanned
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#3325D3] hover:bg-[#281CB0] text-white'
                    }`}
                  >
                    {ocrScanned
                      ? '✓ 학생증 인증 인식 완료 (공간정보빅데이터과 23학번)'
                      : '모바일 학생증 OCR 스캔하기'}
                  </button>
                </div>
              )}

              {/* Department, Grade & Enrollment Status */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  학과 및 학적 상태
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-11 rounded-xl bg-[#F3F4F8] px-3 text-xs sm:text-sm font-medium text-slate-900 border border-transparent focus:border-[#3325D3] focus:bg-white focus:outline-none"
                  >
                    {CAMPUS_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="h-11 rounded-xl bg-[#F3F4F8] px-3 text-xs sm:text-sm font-medium text-slate-900 border border-transparent focus:border-[#3325D3] focus:bg-white focus:outline-none"
                  >
                    <option value="1학년">1학년</option>
                    <option value="2학년">2학년</option>
                    <option value="3학년">3학년</option>
                  </select>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="h-11 rounded-xl bg-[#F3F4F8] px-3 text-xs sm:text-sm font-medium text-slate-900 border border-transparent focus:border-[#3325D3] focus:bg-white focus:outline-none"
                  >
                    <option value="재학생">재학생</option>
                    <option value="휴학생">휴학생</option>
                    <option value="복학생">복학생</option>
                  </select>
                </div>
              </div>

              {errorMsg && (
                <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {errorMsg}
                </div>
              )}

              <div className="mt-6 space-y-2.5">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="w-full h-12 rounded-xl bg-[#3325D3] hover:bg-[#281CB0] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(51,37,211,0.25)] transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  <span>인증 완료하고 캠퍼스 입장하기</span>
                </button>
                <button
                  type="button"
                  onClick={onSkip}
                  className="w-full h-11 rounded-xl text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  건너뛰기 (둘러보기)
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="w-3 h-3 shrink-0" />
                <span>인하공전 포털 계정 정보는 인증 즉시 암호화되며 안전하게 보호됩니다.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Security Policy Modal */}
      {showPolicyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">
                인하공전 안심 구역 운영 정책
              </h3>
              <button
                type="button"
                onClick={() => setShowPolicyModal(false)}
                className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>인하공업전문대학 웹메일(@itc.ac.kr) 또는 모바일 학생증으로 본인 인증한 학우만 글을 등록하고 채팅할 수 있습니다.</span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>교내 CCTV 집중 구역(7호관 로비, 학생회관 편의점 앞, 도서관 광장)에서의 대면 직거래를 기본 권장합니다.</span>
              </li>
              <li className="flex gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>노쇼 및 허위 매물 신고 누적 시 매너학점이 감점되며 즉시 이용이 제한됩니다.</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowPolicyModal(false)}
              className="mt-5 w-full h-11 rounded-xl bg-slate-900 text-white text-sm font-semibold"
            >
              확인했습니다
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
