import React, { useEffect } from 'react';
import { Calendar, ExternalLink, FileText, Globe, Lock, Pencil, Tag, Trash2, User, X } from 'lucide-react';
import { getResearchTopicTheme } from '../config/topicThemes';

export function ResearchDetailModal({ item, canManage, isSamplePreview, onEdit, onRequestDelete, onClose }) {
  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const theme = getResearchTopicTheme(item.category);
  const isPrivate = item.visibility === 'private';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="research-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={`h-2 w-full ${theme.topBar}`} aria-hidden="true" />

        <div className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${theme.modalHeader}`}>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${theme.badge}`}
              >
                <FileText className="h-3.5 w-3.5" />
                {item.category}
              </span>
              {isPrivate ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">
                  <Lock className="h-3 w-3" />
                  미공개(연구진 전용)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <Globe className="h-3 w-3" />
                  전체 공개
                </span>
              )}
            </div>
            <h2 id="research-modal-title" className="text-xl font-bold leading-snug text-slate-900">
              {item.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                {item.author}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                최근 정리: {item.updatedAt}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/80 hover:text-slate-700"
            aria-label="상세 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className={`rounded-xl p-4 ${theme.summaryBox}`}>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">한눈에 보는 요약</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{item.summary}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">상세 연구 노트</h3>
            <div className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{item.detail}</div>
          </div>

          <div>
            <h3 className="mb-2 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Tag className="h-3.5 w-3.5" />
              키워드 태그
            </h3>
            <div className="flex flex-wrap gap-2">
              {(item.tags || []).map((tag) => (
                <span key={tag} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${theme.tagPill}`}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-xs transition ${theme.modalCta}`}
              >
                <ExternalLink className="h-4 w-4" />
                <span>{item.externalLabel || '외부 자료 링크 열기'}</span>
              </a>

              {canManage && !isSamplePreview && (
                <>
                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4" />
                    수정
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDelete(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-4 w-4" />
                    삭제
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
