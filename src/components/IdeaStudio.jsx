import React, { useMemo, useState } from 'react';
import { Database, Lightbulb, Lock, LogIn, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ADMIN_EMAIL } from '../config/admin';
import { getIdeaFormatTheme } from '../config/topicThemes';
import { IDEA_FORMATS, IDEA_STATUSES } from '../data/sampleData';
import { MarkdownPreview } from '../utils/markdown';
import { IdeaDetailModal } from './IdeaDetailModal';
import { IdeaEditorModal } from './IdeaEditorModal';
import { getIdeaStatusBadgeClass } from './ideaStyles';

export function IdeaStudio({
  ideas,
  user,
  isAdmin,
  isLoading,
  isSaving,
  onLogin,
  onSaveIdea,
  onDeleteIdea,
  onSeedSampleIdeas,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('전체');
  const [selectedFormat, setSelectedFormat] = useState('전체');
  const [editingIdea, setEditingIdea] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [viewingIdea, setViewingIdea] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredIdeas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return ideas.filter((idea) => {
      const matchesStatus = selectedStatus === '전체' || idea.status === selectedStatus;
      const matchesFormat = selectedFormat === '전체' || idea.targetFormat === selectedFormat;
      if (!query) return matchesStatus && matchesFormat;

      const text = [idea.title, idea.content, idea.targetFormat, ...(idea.tags || [])].join(' ').toLowerCase();
      return matchesStatus && matchesFormat && text.includes(query);
    });
  }, [ideas, searchQuery, selectedStatus, selectedFormat]);

  if (!isAdmin) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-indigo-100 text-rose-700">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">콘텐츠 아이디어 노트는 관리자 전용 공간입니다</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          {user
            ? `현재 로그인된 계정(${user.email})은 일반 방문자 권한입니다. 지정된 관리자 계정(${ADMIN_EMAIL})으로 로그인하면 초고를 작성·관리할 수 있습니다.`
            : '비로그인 방문자는 공개된 연구 자료 열람만 가능합니다. 초고 및 아이디어를 작성·수정·삭제하려면 관리자 Google 계정으로 로그인해 주세요.'}
        </p>
        {!user && (
          <button
            type="button"
            onClick={onLogin}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4" />
            관리자 Google 로그인
          </button>
        )}
      </section>
    );
  }

  const handleCreateClick = () => {
    setEditingIdea(null);
    setIsEditorOpen(true);
  };

  const handleEditClick = (idea) => {
    setViewingIdea(null);
    setEditingIdea(idea);
    setIsEditorOpen(true);
  };

  const handleSave = async (savedIdea) => {
    await onSaveIdea(savedIdea);
    setIsEditorOpen(false);
    setEditingIdea(null);
  };

  const handleConfirmDelete = async (id) => {
    await onDeleteIdea(id);
    setConfirmDeleteId(null);
    if (viewingIdea?.id === id) {
      setViewingIdea(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* 상단 제어 바 */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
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
            {ideas.length === 0 && (
              <button
                type="button"
                disabled={isSaving}
                onClick={onSeedSampleIdeas}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs font-semibold text-sky-800 transition hover:bg-sky-100 disabled:opacity-60"
              >
                <Database className="h-3.5 w-3.5" />
                {isSaving ? '저장 중...' : '샘플 아이디어 DB에 넣기'}
              </button>
            )}
            <button
              type="button"
              onClick={handleCreateClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              새 아이디어 작성
            </button>
          </div>
        </div>

        {/* 콘텐츠 유형별 컬러 필터 */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="text-xs font-semibold text-slate-500">주제·형식:</span>
          {['전체', ...IDEA_FORMATS].map((format) => {
            const isSelected = selectedFormat === format;
            const formatTheme = getIdeaFormatTheme(format);

            return (
              <button
                key={format}
                type="button"
                onClick={() => setSelectedFormat(format)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? format === '전체'
                      ? 'bg-slate-900 text-white'
                      : `${formatTheme.formatBadge} border shadow-xs`
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {format !== '전체' && <span className={`h-2 w-2 rounded-full ${formatTheme.dot}`} aria-hidden="true" />}
                <span>{format}</span>
              </button>
            );
          })}
        </div>

        {/* 진행 상태 필터 */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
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
      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Firestore에서 아이디어 노트를 불러오는 중입니다...
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">
            {ideas.length === 0 ? '아직 Firestore에 저장된 아이디어가 없습니다' : '조건에 맞는 아이디어가 없습니다'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {ideas.length === 0
              ? '새 아이디어를 직접 작성하거나 샘플 아이디어를 DB에 넣어 시작해 보세요.'
              : '검색어나 상태 필터를 조정해 보세요.'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {ideas.length === 0 && (
              <button
                type="button"
                disabled={isSaving}
                onClick={onSeedSampleIdeas}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800 hover:bg-sky-100 disabled:opacity-60"
              >
                <Database className="h-4 w-4" />
                샘플 아이디어 DB에 넣기
              </button>
            )}
            <button
              type="button"
              onClick={handleCreateClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              첫 아이디어 작성하기
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredIdeas.map((idea) => {
            const isConfirmingDelete = confirmDeleteId === idea.id;
            const formatTheme = getIdeaFormatTheme(idea.targetFormat);

            return (
              <article
                key={idea.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${formatTheme.cardShell}`}
              >
                <div className={`h-2 w-full ${formatTheme.topBar}`} aria-hidden="true" />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${formatTheme.formatBadge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${formatTheme.dot}`} aria-hidden="true" />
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
                      <span className="text-xs font-medium text-slate-400">{idea.updatedAt}</span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                      <button
                        type="button"
                        onClick={() => setViewingIdea(idea)}
                        className="text-left transition hover:underline"
                      >
                        {idea.title}
                      </button>
                    </h3>

                    <div className={`mt-3 max-h-36 overflow-hidden rounded-xl p-3.5 ${formatTheme.previewBox}`}>
                      <MarkdownPreview content={idea.content} compact />
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(idea.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${formatTheme.tagPill}`}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100/90 pt-4">
                    <button
                      type="button"
                      onClick={() => setViewingIdea(idea)}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      전체 초고 보기
                    </button>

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
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <IdeaEditorModal
        isOpen={isEditorOpen}
        initialIdea={editingIdea}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingIdea(null);
        }}
      />

      <IdeaDetailModal
        idea={viewingIdea}
        isAdmin={isAdmin}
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
