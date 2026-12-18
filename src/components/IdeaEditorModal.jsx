import React, { useEffect, useState } from 'react';
import { Eye, FileEdit, X } from 'lucide-react';
import { IDEA_FORMATS, IDEA_STATUSES } from '../data/sampleData';
import { MarkdownPreview } from '../utils/markdown';

const EDITABLE_STATUSES = IDEA_STATUSES.filter((status) => status !== '전체');

export function IdeaEditorModal({ isOpen, initialIdea, onSave, onClose, isSaving }) {
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('아이디어 메모');
  const [targetFormat, setTargetFormat] = useState(IDEA_FORMATS[0]);
  const [tagsInput, setTagsInput] = useState('');
  const [content, setContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialIdea) {
      setTitle(initialIdea.title);
      setStatus(initialIdea.status);
      setTargetFormat(initialIdea.targetFormat);
      setTagsInput((initialIdea.tags || []).join(', '));
      setContent(initialIdea.content);
    } else {
      setTitle('');
      setStatus('아이디어 메모');
      setTargetFormat(IDEA_FORMATS[0]);
      setTagsInput('');
      setContent('## 핵심 아이디어\n\n- ');
    }
    setShowPreview(false);
    setErrorMessage('');
  }, [isOpen, initialIdea]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle) {
      setErrorMessage('제목을 입력해 주세요.');
      return;
    }
    if (!trimmedContent) {
      setErrorMessage('본문 내용을 입력해 주세요.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    await onSave({
      id: initialIdea?.id,
      title: trimmedTitle,
      status,
      targetFormat,
      tags: parsedTags.length > 0 ? parsedTags : ['일반메모'],
      content: trimmedContent,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-editor-title"
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="idea-editor-title" className="text-lg font-bold text-slate-900">
              {initialIdea ? '콘텐츠 아이디어 수정' : '새 콘텐츠 아이디어 작성'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              파일 업로드 없이 텍스트와 간단한 마크다운(## 제목, - 목록, **강조**)으로 Firestore에 저장합니다.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="작성 창 닫기"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {errorMessage && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {errorMessage}
            </div>
          )}

          <div>
            <label htmlFor="idea-title-input" className="block text-xs font-bold text-slate-700">
              제목
            </label>
            <input
              id="idea-title-input"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="예: AI 시대 교사의 질문 설계법 칼럼 초고"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="idea-status-select" className="block text-xs font-bold text-slate-700">
                진행 상태
              </label>
              <select
                id="idea-status-select"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {EDITABLE_STATUSES.map((itemStatus) => (
                  <option key={itemStatus} value={itemStatus}>
                    {itemStatus}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="idea-format-select" className="block text-xs font-bold text-slate-700">
                콘텐츠 형식
              </label>
              <select
                id="idea-format-select"
                value={targetFormat}
                onChange={(event) => setTargetFormat(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {IDEA_FORMATS.map((format) => (
                  <option key={format} value={format}>
                    {format}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="idea-tags-input" className="block text-xs font-bold text-slate-700">
              태그 (쉼표로 구분)
            </label>
            <input
              id="idea-tags-input"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="예: AI교육, 수업설계, 칼럼"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="idea-content-textarea" className="block text-xs font-bold text-slate-700">
                초고 및 아이디어 내용 (마크다운/텍스트)
              </label>
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                    !showPreview ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <FileEdit className="h-3.5 w-3.5" />
                  작성하기
                </button>
                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition ${
                    showPreview ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  미리보기
                </button>
              </div>
            </div>

            {showPreview ? (
              <div className="mt-1.5 min-h-[200px] rounded-xl border border-slate-200 bg-slate-50 p-4">
                {content.trim() ? (
                  <MarkdownPreview content={content} />
                ) : (
                  <p className="text-sm text-slate-400">미리 볼 내용이 없습니다.</p>
                )}
              </div>
            ) : (
              <textarea
                id="idea-content-textarea"
                rows={8}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                placeholder={'## 핵심 주제\n- 도입 사례...\n- **강조하고 싶은 문장**'}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
            >
              {isSaving ? '저장 중...' : initialIdea ? '수정 저장하기' : '아이디어 저장하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
