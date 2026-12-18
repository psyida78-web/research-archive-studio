import React, { useEffect, useState } from 'react';
import { Globe, Lock, X } from 'lucide-react';
import { RESEARCH_CATEGORIES } from '../data/sampleData';

const EDITABLE_CATEGORIES = RESEARCH_CATEGORIES.filter((cat) => cat !== '전체');

export function ResearchEditorModal({ isOpen, initialItem, onSave, onClose, isSaving }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(EDITABLE_CATEGORIES[0]);
  const [visibility, setVisibility] = useState('public');
  const [author, setAuthor] = useState('');
  const [summary, setSummary] = useState('');
  const [detail, setDetail] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [externalLabel, setExternalLabel] = useState('Google Drive 원문 보기');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialItem) {
      setTitle(initialItem.title || '');
      setCategory(initialItem.category || EDITABLE_CATEGORIES[0]);
      setVisibility(initialItem.visibility === 'private' ? 'private' : 'public');
      setAuthor(initialItem.author || '');
      setSummary(initialItem.summary || '');
      setDetail(initialItem.detail || '');
      setTagsInput((initialItem.tags || []).join(', '));
      setExternalUrl(initialItem.externalUrl || '');
      setExternalLabel(initialItem.externalLabel || 'Google Drive 원문 보기');
    } else {
      setTitle('');
      setCategory(EDITABLE_CATEGORIES[0]);
      setVisibility('public');
      setAuthor('');
      setSummary('');
      setDetail('');
      setTagsInput('');
      setExternalUrl('https://drive.google.com/');
      setExternalLabel('Google Drive 원문 보기');
    }
    setErrorMessage('');
  }, [isOpen, initialItem]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedUrl = externalUrl.trim();

    if (!trimmedTitle) {
      setErrorMessage('연구 자료 제목을 입력해 주세요.');
      return;
    }
    if (!trimmedSummary) {
      setErrorMessage('요약 내용을 입력해 주세요.');
      return;
    }
    if (trimmedUrl && !/^https?:\/\//i.test(trimmedUrl)) {
      setErrorMessage('외부 링크는 http:// 또는 https:// 로 시작해야 합니다.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean);

    await onSave({
      id: initialItem?.id,
      title: trimmedTitle,
      category,
      visibility,
      author: author.trim() || '교수자 연구실 아카이브',
      summary: trimmedSummary,
      detail: detail.trim() || trimmedSummary,
      tags: parsedTags.length > 0 ? parsedTags : ['연구자료'],
      externalUrl: trimmedUrl || 'https://drive.google.com/',
      externalLabel: externalLabel.trim() || '외부 자료 링크 열기',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="research-editor-title"
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="research-editor-title" className="text-lg font-bold text-slate-900">
              {initialItem ? '연구 자료 수정' : '새 연구 자료 등록'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              공개 범위를 선택해 미공개 내부 자료를 연구진에게만 안전하게 공유할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="연구 자료 편집 창 닫기"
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
            <label htmlFor="res-title" className="block text-xs font-bold text-slate-700">
              자료 제목
            </label>
            <input
              id="res-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="예: 생성형 AI 기반 형성평가 피드백 연구"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="res-category" className="block text-xs font-bold text-slate-700">
                주제 분류
              </label>
              <select
                id="res-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              >
                {EDITABLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-slate-700">접근 권한 (공개 범위)</span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setVisibility('public')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    visibility === 'public'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  전체 공개
                </button>
                <button
                  type="button"
                  onClick={() => setVisibility('private')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    visibility === 'private'
                      ? 'border-rose-500 bg-rose-50 text-rose-800'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  미공개(연구진)
                </button>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="res-author" className="block text-xs font-bold text-slate-700">
              출처 / 학회 / 연도
            </label>
            <input
              id="res-author"
              type="text"
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="예: 교육공학연구 · 2026"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-summary" className="block text-xs font-bold text-slate-700">
              핵심 요약 (목록 카드 표시)
            </label>
            <textarea
              id="res-summary"
              rows={2}
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              placeholder="자료의 핵심 내용을 1~2문장으로 적어 주세요."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-detail" className="block text-xs font-bold text-slate-700">
              상세 연구 노트
            </label>
            <textarea
              id="res-detail"
              rows={4}
              value={detail}
              onChange={(event) => setDetail(event.target.value)}
              placeholder="핵심 발견, 수업 적용 팁 등 자세한 메모를 적어 주세요."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="res-tags" className="block text-xs font-bold text-slate-700">
              키워드 태그 (쉼표로 구분)
            </label>
            <input
              id="res-tags"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="예: AI교육, 형성평가, 수업설계"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="res-url" className="block text-xs font-bold text-slate-700">
                외부 자료 URL (Google Drive / 논문 링크)
              </label>
              <input
                id="res-url"
                type="url"
                value={externalUrl}
                onChange={(event) => setExternalUrl(event.target.value)}
                placeholder="https://drive.google.com/..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="res-url-label" className="block text-xs font-bold text-slate-700">
                링크 버튼 이름
              </label>
              <input
                id="res-url-label"
                type="text"
                value={externalLabel}
                onChange={(event) => setExternalLabel(event.target.value)}
                placeholder="예: Google Drive 원문 보기"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
              />
            </div>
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
              {isSaving ? '저장 중...' : initialItem ? '수정 저장하기' : '연구 자료 등록하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
