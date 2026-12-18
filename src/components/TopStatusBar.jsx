import React from 'react';
import {
  BookOpen,
  Bot,
  Eye,
  Lightbulb,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { USER_ROLES } from '../config/admin';

export function TopStatusBar({
  activeTab,
  onTabChange,
  user,
  userRole,
  authLoading,
  onLogin,
  onLogout,
  researchCount,
  ideaCount,
  taskCount,
}) {
  const canManage = userRole === 'admin' || userRole === 'researcher';
  const roleInfo = USER_ROLES[userRole] || USER_ROLES.viewer;

  const renderStatusBadge = () => {
    if (canManage) {
      return (
        <div className="flex items-center gap-2 font-medium text-amber-950">
          <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            현재 권한: <strong>{roleInfo.label}</strong> ({user?.email}) — 미공개 자료, 미팅 분석, AI 도구를 모두 사용할 수 있습니다.
          </span>
        </div>
      );
    }

    if (user) {
      return (
        <div className="flex items-center gap-2 font-medium text-slate-700">
          <ShieldAlert className="h-4 w-4 shrink-0 text-slate-500" />
          <span>
            현재 권한: <strong>{roleInfo.label}</strong> ({user.email}) — 허가된 연구진이 아니므로 공개 자료 열람만 가능합니다.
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
      <div
        className={
          canManage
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
                연구진 Google 로그인
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-500 text-white shadow-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-indigo-600">교육학 연구실 통합 워크스페이스</p>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              연구 아카이브 &amp; AI 연구 코디네이터
            </h1>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100/90 p-1" aria-label="주요 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('research')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'research' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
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
            onClick={() => onTabChange('hub')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'hub' ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bot className="h-4 w-4" />
            <span>미팅·AI 분석</span>
            {canManage && (
              <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700">
                {taskCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'ideas' ? 'bg-white text-rose-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>콘텐츠 아이디어</span>
            {canManage && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                {ideaCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onTabChange('governance')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'governance' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>권한·보안·운영</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
