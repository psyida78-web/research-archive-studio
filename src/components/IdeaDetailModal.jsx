import React, { useEffect } from 'react';
import { Calendar, FileText, Pencil, Tag, Trash2, X } from 'lucide-react';
import { MarkdownPreview } from '../utils/markdown';
import { getIdeaStatusBadgeClass } from './ideaStyles';

export function IdeaDetailModal({ idea, isAdminPreview, onEdit, onRequestDelete, onClose }) {
  useEffect(() => {
    if (!idea) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [idea, onClose]);

  if (!idea) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-detail-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getIdeaStatusBadgeClass(
                  idea.status
                )}`}
              >
                {idea.status}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                <FileText className="h-3 w-3" />
                {idea.targetFormat}
              </span>
            </div>

            <h2 id="idea-detail-title" className="text-xl font-bold leading-snug text-slate-900">
              {idea.title}
            </h2>

            <p className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5" />
              최근 수정: {idea.updatedAt}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="초고 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-5">
          <MarkdownPreview content={idea.content} />
        </div>

        <div className="mt-5">
          <span className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-slate-500">
            <Tag className="h-3.5 w-3.5" />
            태그
          </span>
          <div className="flex flex-wrap gap-2">
            {idea.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {isAdminPreview ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(idea)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Pencil className="h-4 w-4" />
                수정하기
              </button>
              <button
                type="button"
                onClick={() => onRequestDelete(idea.id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
                삭제하기
              </button>
            </div>
          ) : (
            <span className="text-xs text-slate-400">공개 열람 모드에서는 읽기만 가능합니다.</span>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
