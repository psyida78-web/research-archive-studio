import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Database,
  ExternalLink,
  Globe,
  Info,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Trash2,
} from 'lucide-react';
import { getResearchTopicTheme } from '../config/topicThemes';
import { RESEARCH_CATEGORIES } from '../data/sampleData';
import { ResearchDetailModal } from './ResearchDetailModal';
import { ResearchEditorModal } from './ResearchEditorModal';

export function ResearchArchive({
  items,
  isSampleFallback,
  isLoading,
  canManage,
  isSaving,
  onSaveItem,
  onDeleteItem,
  onSeedSampleResearch,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [visibilityFilter, setVisibilityFilter] = useState('전체');
  const [activeItem, setActiveItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    items.forEach((item) => {
      (item.tags || []).forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const itemVis = item.visibility === 'private' ? 'private' : 'public';
      const matchesVisibility =
        visibilityFilter === '전체' ||
        (visibilityFilter === '공개' && itemVis === 'public') ||
        (visibilityFilter === '미공개' && itemVis === 'private');
      const matchesCategory = selectedCategory === '전체' || item.category === selectedCategory;
      const matchesTag = selectedTag === '전체' || (item.tags || []).includes(selectedTag);

      if (!normalizedQuery) {
        return matchesVisibility && matchesCategory && matchesTag;
      }

      const searchableText = [item.title, item.summary, item.detail, item.author, ...(item.tags || [])]
        .join(' ')
        .toLowerCase();

      return matchesVisibility && matchesCategory && matchesTag && searchableText.includes(normalizedQuery);
    });
  }, [items, searchQuery, selectedCategory, selectedTag, visibilityFilter]);

  const hasActiveFilter =
    searchQuery.trim() !== '' || selectedCategory !== '전체' || selectedTag !== '전체' || visibilityFilter !== '전체';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('전체');
    setSelectedTag('전체');
    setVisibilityFilter('전체');
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (item) => {
    setActiveItem(null);
    setEditingItem(item);
    setIsEditorOpen(true);
  };

  const handleSave = async (formData) => {
    await onSaveItem(formData);
    setIsEditorOpen(false);
    setEditingItem(null);
  };

  const handleConfirmDelete = async (id) => {
    await onDeleteItem(id);
    setConfirmDeleteId(null);
    if (activeItem?.id === id) {
      setActiveItem(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* 빈 DB 안내용 샘플 표시 배너 */}
      {isSampleFallback && !isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <div className="flex items-center gap-2.5">
            <Info className="h-5 w-5 shrink-0 text-sky-700" />
            <span>
              현재 Firestore 데이터베이스가 비어 있어 <strong>안내용 샘플 자료</strong>를 표시하고 있습니다.
              {canManage && ' 아래 버튼으로 샘플 자료(공개 + 미공개 예시 포함)를 DB에 저장해 보세요.'}
            </span>
          </div>
          {canManage && (
            <button
              type="button"
              disabled={isSaving}
              onClick={onSeedSampleResearch}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-800 disabled:opacity-60"
            >
              <Database className="h-3.5 w-3.5" />
              {isSaving ? '저장 중...' : '샘플 연구 자료 DB에 넣기'}
            </button>
          )}
        </div>
      )}

      {/* 검색 및 주제별 컬러 필터 영역 */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="논문 제목, 요약, 태그로 검색해 보세요 (예: 형성평가, 질적연구)"
              aria-label="연구 자료 검색"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {RESEARCH_CATEGORIES.map((category) => {
                const isSelected = selectedCategory === category;
                const theme = getResearchTopicTheme(category);

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? category === '전체'
                          ? 'bg-slate-900 text-white shadow-sm'
                          : theme.activeFilter
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {category !== '전체' && (
                      <span
                        className={`h-2 w-2 rounded-full ${isSelected ? 'bg-white' : theme.dot}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{category}</span>
                  </button>
                );
              })}
            </div>

            {canManage && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                새 연구 자료 등록
              </button>
            )}
          </div>
        </div>

        {/* 연구진 전용 공개/미공개 필터 */}
        {canManage && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">공개 범위:</span>
            {['전체', '공개', '미공개'].map((visOption) => (
              <button
                key={visOption}
                type="button"
                onClick={() => setVisibilityFilter(visOption)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  visibilityFilter === visOption
                    ? visOption === '미공개'
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {visOption === '미공개' && <Lock className="h-3 w-3" />}
                {visOption === '공개' && <Globe className="h-3 w-3" />}
                <span>{visOption}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
            <Tag className="h-3.5 w-3.5" />
            태그 필터:
          </span>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedTag === tag
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {tag === '전체' ? '전체 태그' : `#${tag}`}
            </button>
          ))}

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              필터 초기화
            </button>
          )}
        </div>
      </div>

      {/* 결과 개수 표시 */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          {isLoading ? (
            'Firestore에서 연구 자료를 불러오는 중입니다...'
          ) : (
            <>
              총 <strong className="font-bold text-slate-900">{filteredItems.length}</strong>건의 연구 자료가 주제별
              컬러 카드로 표시되고 있습니다.
            </>
          )}
        </p>
      </div>

      {/* 연구 자료 카드 목록 */}
      {!isLoading && filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">조건에 맞는 연구 자료가 없습니다</h3>
          <p className="mt-1 text-sm text-slate-500">검색어를 바꾸거나 필터 초기화를 눌러 전체 자료를 확인해 보세요.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            전체 자료 보기
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => {
            const isConfirmingDelete = confirmDeleteId === item.id;
            const theme = getResearchTopicTheme(item.category);
            const isPrivate = item.visibility === 'private';

            return (
              <article
                key={item.id}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${theme.cardShell}`}
              >
                <div className={`h-2 w-full ${theme.topBar}`} aria-hidden="true" />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${theme.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} aria-hidden="true" />
                          {item.category}
                        </span>
                        {isPrivate && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-800">
                            <Lock className="h-3 w-3" />
                            미공개
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500">{item.author}</span>
                    </div>

                    <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                      <button
                        type="button"
                        onClick={() => setActiveItem(item)}
                        className="text-left transition hover:underline"
                      >
                        {item.title}
                      </button>
                    </h3>

                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.summary}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(item.tags || []).map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setSelectedTag(tag)}
                          className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition ${theme.tagPill}`}
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100/90 pt-4">
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${theme.linkText}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>{item.externalLabel || '원문 링크'}</span>
                    </a>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveItem(item)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${theme.detailBtn}`}
                      >
                        상세 내용 보기
                      </button>

                      {canManage && !isSampleFallback && (
                        isConfirmingDelete ? (
                          <div className="flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1">
                            <span className="text-xs font-semibold text-rose-700">삭제?</span>
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(item.id)}
                              className="rounded bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-rose-700"
                            >
                              확인
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                              취소
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              수정
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              삭제
                            </button>
                          </>
                        )
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ResearchDetailModal
        item={activeItem}
        canManage={canManage}
        isSamplePreview={isSampleFallback}
        onEdit={handleOpenEdit}
        onRequestDelete={(id) => {
          setActiveItem(null);
          setConfirmDeleteId(id);
        }}
        onClose={() => setActiveItem(null)}
      />

      <ResearchEditorModal
        isOpen={isEditorOpen}
        initialItem={editingItem}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingItem(null);
        }}
      />
    </section>
  );
}
