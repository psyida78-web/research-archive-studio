import React from 'react';
import { BookOpen, Eye, Lightbulb, LogIn, LogOut, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';

export function TopStatusBar({
  activeTab,
  onTabChange,
  user,
  isAdmin,
  authLoading,
  onLogin,
  onLogout,
  researchCount,
  ideaCount,
}) {
  const renderStatusBadge = () => {
    if (isAdmin) {
      return (
        <div className="flex items-center gap-2 font-medium text-amber-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            현재 상태: <strong>관리자 모드</strong> ({user?.email}) — 연구 자료 및 아이디어의 작성·수정·삭제가 가능합니다.
          </span>
        </div>
      );
    }

    if (user) {
      return (
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <ShieldAlert className="h-4 w-4 shrink-0 text-slate-500" />
          <span>
            현재 상태: <strong>방문자 열람 모드</strong> ({user.email}) — 지정된 관리자 계정이 아니므로 읽기만 가능합니다.
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2 font-medium text-emerald-900">
        <Eye className="h-4 w-4 shrink-0 text-emerald-700" />
        <span>
          현재 상태: <strong>공개 열람 모드</strong> — 비로그인 방문자는 공개된 연구 자료 열람만 가능합니다.
        </span>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur">
      {/* 상단 인증·권한 상태 배너 */}
      <div
        className={
          isAdmin
            ? 'border-b border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/70 px-4 py-2 text-xs'
            : user
              ? 'border-b border-slate-200 bg-slate-100/90 px-4 py-2 text-xs'
              : 'border-b border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50/70 px-4 py-2 text-xs'
        }
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          {renderStatusBadge()}

          <div className="flex items-center gap-2">
            {authLoading ? (
              <span className="text-xs text-slate-500">로그인 상태 확인 중...</span>
            ) : user ? (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                로그아웃
              </button>
            ) : (
              <button
                type="button"
                onClick={onLogin}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                <LogIn className="h-3.5 w-3.5" />
                관리자 Google 로그인
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 메인 네비게이션 */}
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600">교육학 연구자의 컬러 아카이브</p>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              연구 아카이브 &amp; 콘텐츠 아이디어 노트
            </h1>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-xl bg-slate-100/90 p-1" aria-label="주요 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('research')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === 'research'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>연구 자료</span>
            <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
              {researchCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === 'ideas'
                ? 'bg-white text-rose-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>콘텐츠 아이디어</span>
            {isAdmin && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                {ideaCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
