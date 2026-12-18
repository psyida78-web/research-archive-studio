import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { AlertCircle, X } from 'lucide-react';
import { IdeaStudio } from './components/IdeaStudio';
import { ResearchArchive } from './components/ResearchArchive';
import { TopStatusBar } from './components/TopStatusBar';
import { isAdminEmail } from './config/admin';
import { SAMPLE_CONTENT_IDEAS, SAMPLE_RESEARCH_ITEMS } from './data/sampleData';
import { auth, db, googleProvider } from './firebase';

function formatAuthError(error) {
  if (error?.code === 'auth/popup-closed-by-user') {
    return '로그인 창이 닫혔습니다. 다시 시도해 주세요.';
  }
  if (error?.code === 'auth/unauthorized-domain') {
    return '현재 도메인이 Firebase 승인된 도메인(Authorized domains)에 등록되어 있지 않습니다.';
  }
  return `로그인 중 오류가 발생했습니다: ${error?.message || '알 수 없는 오류'}`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [dbResearchItems, setDbResearchItems] = useState([]);
  const [researchLoading, setResearchLoading] = useState(true);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [bannerError, setBannerError] = useState('');

  const isAdmin = isAdminEmail(user?.email);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const researchQuery = query(collection(db, 'researchItems'), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(
      researchQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setDbResearchItems(docs);
        setResearchLoading(false);
      },
      (error) => {
        setBannerError(`연구 자료를 불러오지 못했습니다: ${error.message}`);
        setResearchLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      setIdeas([]);
      setIdeasLoading(false);
      return undefined;
    }

    setIdeasLoading(true);
    const ideasQuery = query(collection(db, 'contentIdeas'), orderBy('updatedAt', 'desc'));
    const unsubscribe = onSnapshot(
      ideasQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setIdeas(docs);
        setIdeasLoading(false);
      },
      (error) => {
        setBannerError(`아이디어 노트를 불러오지 못했습니다: ${error.message}`);
        setIdeasLoading(false);
      }
    );
    return () => unsubscribe();
  }, [isAdmin]);

  const handleLogin = async () => {
    setBannerError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      setBannerError(formatAuthError(error));
    }
  };

  const handleLogout = async () => {
    setBannerError('');
    try {
      await signOut(auth);
    } catch (error) {
      setBannerError(`로그아웃 중 오류가 발생했습니다: ${error.message}`);
    }
  };

  const runFirestoreAction = async (actionFn, errorPrefix) => {
    setBannerError('');
    setIsSaving(true);
    try {
      await actionFn();
    } catch (error) {
      setBannerError(`${errorPrefix}: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveResearch = (itemData) =>
    runFirestoreAction(async () => {
      const { id, ...fields } = itemData;
      if (id) {
        await updateDoc(doc(db, 'researchItems', id), {
          ...fields,
          updatedTimestamp: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'researchItems'), {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      }
    }, '연구 자료 저장에 실패했습니다');

  const handleDeleteResearch = (id) =>
    runFirestoreAction(async () => {
      await deleteDoc(doc(db, 'researchItems', id));
    }, '연구 자료 삭제에 실패했습니다');

  const handleSeedSampleResearch = () =>
    runFirestoreAction(async () => {
      const batch = writeBatch(db);
      SAMPLE_RESEARCH_ITEMS.forEach((item) => {
        const { id: _unusedId, ...fields } = item;
        const ref = doc(collection(db, 'researchItems'));
        batch.set(ref, {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      });
      await batch.commit();
    }, '샘플 연구 자료를 저장하지 못했습니다');

  const handleSaveIdea = (ideaData) =>
    runFirestoreAction(async () => {
      const { id, ...fields } = ideaData;
      if (id) {
        await updateDoc(doc(db, 'contentIdeas', id), {
          ...fields,
          updatedTimestamp: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'contentIdeas'), {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      }
    }, '아이디어 저장에 실패했습니다');

  const handleDeleteIdea = (id) =>
    runFirestoreAction(async () => {
      await deleteDoc(doc(db, 'contentIdeas', id));
    }, '아이디어 삭제에 실패했습니다');

  const handleSeedSampleIdeas = () =>
    runFirestoreAction(async () => {
      const batch = writeBatch(db);
      SAMPLE_CONTENT_IDEAS.forEach((idea) => {
        const { id: _unusedId, ...fields } = idea;
        const ref = doc(collection(db, 'contentIdeas'));
        batch.set(ref, {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      });
      await batch.commit();
    }, '샘플 아이디어를 저장하지 못했습니다');

  const isSampleFallback = !researchLoading && dbResearchItems.length === 0;
  const displayedResearchItems = isSampleFallback ? SAMPLE_RESEARCH_ITEMS : dbResearchItems;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900">
      <TopStatusBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        researchCount={displayedResearchItems.length}
        ideaCount={ideas.length}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">
        {bannerError && (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{bannerError}</span>
            </div>
            <button
              type="button"
              onClick={() => setBannerError('')}
              className="rounded-lg p-1 text-rose-500 hover:bg-rose-100"
              aria-label="오류 안내 닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {activeTab === 'research' ? (
          <ResearchArchive
            items={displayedResearchItems}
            isSampleFallback={isSampleFallback}
            isLoading={researchLoading}
            isAdmin={isAdmin}
            isSaving={isSaving}
            onSaveItem={handleSaveResearch}
            onDeleteItem={handleDeleteResearch}
            onSeedSampleResearch={handleSeedSampleResearch}
          />
        ) : (
          <IdeaStudio
            ideas={ideas}
            user={user}
            isAdmin={isAdmin}
            isLoading={ideasLoading}
            isSaving={isSaving}
            onLogin={handleLogin}
            onSaveIdea={handleSaveIdea}
            onDeleteIdea={handleDeleteIdea}
            onSeedSampleIdeas={handleSeedSampleIdeas}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Firebase Google 인증 · Firestore 실시간 저장 연동 완료 · 4교시에서 AI 요약 기능이 연결됩니다.
      </footer>
    </div>
  );
}
