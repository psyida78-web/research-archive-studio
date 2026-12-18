import React, { useMemo, useState } from 'react';
import { Lightbulb, Pencil, Plus, RotateCcw, Search, ShieldAlert, Trash2 } from 'lucide-react';
import { IDEA_STATUSES } from '../data/sampleData';
import { MarkdownPreview } from '../utils/markdown';
import { IdeaDetailModal } from './IdeaDetailModal';
import { IdeaEditorModal } from './IdeaEditorModal';
import { getIdeaStatusBadgeClass } from './ideaStyles';

export function IdeaStudio({
  ideas,
  isAdminPreview,
  onSwitchToAdmin,
  onSaveIdea,
  onDeleteIdea,
  onResetSampleData,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('전체');
  const [editingIdea, setEditingIdea] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [viewingIdea, setViewingIdea] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredIdeas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return ideas.filter((idea) => {
      const matchesStatus = selectedStatus === '전체' || idea.status === selectedStatus;
      if (!query) return matchesStatus;

      const text = [idea.title, idea.content, idea.targetFormat, ...idea.tags].join(' ').toLowerCase();
      return matchesStatus && text.includes(query);
    });
  }, [ideas, searchQuery, selectedStatus]);

  const handleCreateClick = () => {
    setEditingIdea(null);
    setIsEditorOpen(true);
  };

  const handleEditClick = (idea) => {
    setViewingIdea(null);
    setEditingIdea(idea);
    setIsEditorOpen(true);
  };

  const handleSave = (savedIdea) => {
    onSaveIdea(savedIdea);
    setIsEditorOpen(false);
    setEditingIdea(null);
  };

  const handleConfirmDelete = (id) => {
    onDeleteIdea(id);
    setConfirmDeleteId(null);
    if (viewingIdea?.id === id) {
      setViewingIdea(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* 공개 열람 모드일 때 안내 */}
      {!isAdminPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-emerald-700" />
            <span>
              현재 <strong>공개 열람 모드</strong>입니다. 새 초고를 작성하거나 수정·삭제하려면{' '}
              <strong>관리자 미리보기(샘플)</strong>로 전환하세요.
            </span>
          </div>
          <button
            type="button"
            onClick={onSwitchToAdmin}
            className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
          >
            관리자 미리보기(샘플)로 전환
          </button>
        </div>
      )}

      {/* 상단 제어 바 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="아이디어 제목, 본문 내용, 태그로 검색해 보세요"
              aria-label="콘텐츠 아이디어 검색"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdminPreview && (
              <>
                <button
                  type="button"
                  onClick={onResetSampleData}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  샘플 초기화
                </button>
                <button
                  type="button"
                  onClick={handleCreateClick}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  새 아이디어 작성
                </button>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold text-slate-500">진행 상태:</span>
          {IDEA_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedStatus === status
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* 아이디어 카드 목록 */}
      {filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">표시할 콘텐츠 아이디어가 없습니다</h3>
          <p className="mt-1 text-sm text-slate-500">
            검색어나 상태 필터를 조정하거나 새로운 초고 메모를 작성해 보세요.
          </p>
          {isAdminPreview && (
            <button
              type="button"
              onClick={handleCreateClick}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              첫 아이디어 작성하기
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredIdeas.map((idea) => {
            const isConfirmingDelete = confirmDeleteId === idea.id;

            return (
              <article
                key={idea.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getIdeaStatusBadgeClass(
                          idea.status
                        )}`}
                      >
                        {idea.status}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {idea.targetFormat}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">{idea.updatedAt}</span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                    <button
                      type="button"
                      onClick={() => setViewingIdea(idea)}
                      className="text-left transition hover:text-indigo-700"
                    >
                      {idea.title}
                    </button>
                  </h3>

                  <div className="mt-3 max-h-36 overflow-hidden rounded-xl bg-slate-50 p-3.5">
                    <MarkdownPreview content={idea.content} compact />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setViewingIdea(idea)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    전체 초고 보기
                  </button>

                  {isAdminPreview && (
                    <div className="flex items-center gap-2">
                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 px-2 py-1">
                          <span className="text-xs font-semibold text-rose-700">삭제할까요?</span>
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(idea.id)}
                            className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            확인
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                          >
                            취소
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEditClick(idea)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            수정
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(idea.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            삭제
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <IdeaEditorModal
        isOpen={isEditorOpen}
        initialIdea={editingIdea}
        onSave={handleSave}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingIdea(null);
        }}
      />

      <IdeaDetailModal
        idea={viewingIdea}
        isAdminPreview={isAdminPreview}
        onEdit={handleEditClick}
        onRequestDelete={(id) => {
          setViewingIdea(null);
          setConfirmDeleteId(id);
        }}
        onClose={() => setViewingIdea(null)}
      />
    </section>
  );
}
