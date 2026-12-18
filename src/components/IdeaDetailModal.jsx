import React, { useEffect } from 'react';
import { Calendar, FileText, Pencil, Tag, Trash2, X } from 'lucide-react';
import { getIdeaFormatTheme } from '../config/topicThemes';
import { MarkdownPreview } from '../utils/markdown';
import { getIdeaStatusBadgeClass } from './ideaStyles';

export function IdeaDetailModal({ idea, isAdmin, onEdit, onRequestDelete, onClose }) {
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

  const formatTheme = getIdeaFormatTheme(idea.targetFormat);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-detail-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={`h-2 w-full ${formatTheme.topBar}`} aria-hidden="true" />

        <div className={`flex items-start justify-between gap-4 border-b px-6 py-5 ${formatTheme.modalHeader}`}>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${formatTheme.formatBadge}`}
              >
                <FileText className="h-3 w-3" />
                {idea.targetFormat}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getIdeaStatusBadgeClass(
                  idea.status
                )}`}
              >
                {idea.status}
              </span>
            </div>

            <h2 id="idea-detail-title" className="text-xl font-bold leading-snug text-slate-900">
              {idea.title}
            </h2>

            <p className="inline-flex items-center gap-1 text-xs text-slate-600">
              <Calendar className="h-3.5 w-3.5" />
              최근 수정: {idea.updatedAt}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/80 hover:text-slate-700"
            aria-label="초고 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className={`rounded-xl p-5 ${formatTheme.previewBox}`}>
            <MarkdownPreview content={idea.content} />
          </div>

          <div>
            <span className="mb-2 inline-flex items-center gap-1 text-xs font-bold text-slate-500">
              <Tag className="h-3.5 w-3.5" />
              태그
            </span>
            <div className="flex flex-wrap gap-2">
              {(idea.tags || []).map((tag) => (
                <span key={tag} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${formatTheme.tagPill}`}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(idea)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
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
              <span className="text-xs text-slate-400">관리자만 수정 및 삭제할 수 있습니다.</span>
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
    </div>
  );
}
