import React from 'react';
import { BookOpen, Eye, Lightbulb, ShieldCheck } from 'lucide-react';

export function TopStatusBar({ activeTab, onTabChange, viewMode, onViewModeChange, researchCount, ideaCount }) {
  const isAdminPreview = viewMode === 'admin';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      {/* 상단 상태 배너: 공개 열람 모드 / 관리자 미리보기(샘플) 표시 */}
      <div
        className={
          isAdminPreview
            ? 'border-b border-amber-200 bg-amber-50/90 px-4 py-2 text-xs text-amber-900'
            : 'border-b border-emerald-200 bg-emerald-50/90 px-4 py-2 text-xs text-emerald-900'
        }
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            {isAdminPreview ? (
              <>
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  현재 상태: <strong>관리자 미리보기(샘플)</strong> — 아이디어 작성·수정·삭제를 자유롭게 테스트할 수 있습니다.
                </span>
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 shrink-0 text-emerald-700" />
                <span>
                  현재 상태: <strong>공개 열람 모드</strong> — 방문자에게 보이는 읽기 전용 화면입니다.
                </span>
              </>
            )}
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-xs">
            <button
              type="button"
              onClick={() => onViewModeChange('public')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                !isAdminPreview
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              공개 열람 모드
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('admin')}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                isAdminPreview
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              관리자 미리보기(샘플)
            </button>
          </div>
        </div>
      </div>

      {/* 메인 네비게이션 */}
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-indigo-600">교육학 연구자의 디지털 서재</p>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            연구 아카이브 &amp; 콘텐츠 아이디어 노트
          </h1>
        </div>

        <nav className="flex items-center gap-2 rounded-xl bg-slate-100 p-1" aria-label="주요 메뉴">
          <button
            type="button"
            onClick={() => onTabChange('research')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === 'research'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>연구 자료</span>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
              {researchCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('ideas')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              activeTab === 'ideas'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            <span>콘텐츠 아이디어</span>
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-indigo-700">
              {ideaCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
