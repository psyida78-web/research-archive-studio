import React, { useEffect, useState } from 'react';
import { IdeaStudio } from './components/IdeaStudio';
import { ResearchArchive } from './components/ResearchArchive';
import { TopStatusBar } from './components/TopStatusBar';
import { SAMPLE_CONTENT_IDEAS, SAMPLE_RESEARCH_ITEMS } from './data/sampleData';

const STORAGE_KEY = 'research-archive-sample-ideas-v1';

function loadInitialIdeas() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // localStorage 접근 불가 시 기본 샘플 데이터를 사용합니다.
  }
  return SAMPLE_CONTENT_IDEAS;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [viewMode, setViewMode] = useState('admin');
  const [ideas, setIdeas] = useState(loadInitialIdeas);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ideas));
    } catch {
      // 저장 공간 오류는 무시하고 메모리 상태로 동작합니다.
    }
  }, [ideas]);

  const handleSaveIdea = (savedIdea) => {
    setIdeas((prev) => {
      const exists = prev.some((item) => item.id === savedIdea.id);
      if (exists) {
        return prev.map((item) => (item.id === savedIdea.id ? savedIdea : item));
      }
      return [savedIdea, ...prev];
    });
  };

  const handleDeleteIdea = (id) => {
    setIdeas((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetSampleData = () => {
    setIdeas(SAMPLE_CONTENT_IDEAS);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopStatusBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        researchCount={SAMPLE_RESEARCH_ITEMS.length}
        ideaCount={ideas.length}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {activeTab === 'research' ? (
          <ResearchArchive items={SAMPLE_RESEARCH_ITEMS} />
        ) : (
          <IdeaStudio
            ideas={ideas}
            isAdminPreview={viewMode === 'admin'}
            onSwitchToAdmin={() => setViewMode('admin')}
            onSaveIdea={handleSaveIdea}
            onDeleteIdea={handleDeleteIdea}
            onResetSampleData={handleResetSampleData}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        샘플 데이터 기반 프로토타입 · 다음 단계에서 실시간 데이터베이스 및 AI 요약 기능이 연결됩니다.
      </footer>
    </div>
  );
}
