import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, RotateCcw, Search, Tag } from 'lucide-react';
import { RESEARCH_CATEGORIES } from '../data/sampleData';
import { ResearchDetailModal } from './ResearchDetailModal';

export function ResearchArchive({ items }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedTag, setSelectedTag] = useState('전체');
  const [activeItem, setActiveItem] = useState(null);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    items.forEach((item) => {
      item.tags.forEach((tag) => tagSet.add(tag));
    });
    return ['전체', ...Array.from(tagSet)];
  }, [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory = selectedCategory === '전체' || item.category === selectedCategory;
      const matchesTag = selectedTag === '전체' || item.tags.includes(selectedTag);

      if (!normalizedQuery) {
        return matchesCategory && matchesTag;
      }

      const searchableText = [item.title, item.summary, item.detail, item.author, ...item.tags]
        .join(' ')
        .toLowerCase();

      return matchesCategory && matchesTag && searchableText.includes(normalizedQuery);
    });
  }, [items, searchQuery, selectedCategory, selectedTag]);

  const hasActiveFilter = searchQuery.trim() !== '' || selectedCategory !== '전체' || selectedTag !== '전체';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('전체');
    setSelectedTag('전체');
  };

  return (
    <section className="space-y-6">
      {/* 검색 및 필터 영역 */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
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

          <div className="flex flex-wrap items-center gap-1.5">
            {RESEARCH_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === category
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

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
          총 <strong className="font-bold text-slate-900">{filteredItems.length}</strong>건의 연구 자료가 표시되고 있습니다.
        </p>
      </div>

      {/* 연구 자료 카드 목록 */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-slate-800">조건에 맞는 연구 자료가 없습니다</h3>
          <p className="mt-1 text-sm text-slate-500">검색어를 바꾸거나 필터 초기화를 눌러 전체 자료를 확인해 보세요.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" />
            전체 자료 보기
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredItems.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {item.category}
                  </span>
                  <span className="text-xs text-slate-400">{item.author}</span>
                </div>

                <h3 className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  <button
                    type="button"
                    onClick={() => setActiveItem(item)}
                    className="text-left transition hover:text-indigo-700"
                  >
                    {item.title}
                  </button>
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{item.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSelectedTag(tag)}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>{item.externalLabel || '원문 링크'}</span>
                </a>

                <button
                  type="button"
                  onClick={() => setActiveItem(item)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  상세 내용 보기
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ResearchDetailModal item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  );
}
