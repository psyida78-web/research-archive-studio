import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AlertCircle, X } from 'lucide-react';
import { GovernancePanel } from './components/GovernancePanel';
import { IdeaStudio } from './components/IdeaStudio';
import { ResearchArchive } from './components/ResearchArchive';
import { ResearchHub } from './components/ResearchHub';
import { TopStatusBar } from './components/TopStatusBar';
import { isAdminEmail, normalizeEmail, resolveUserRole } from './config/admin';
import {
  SAMPLE_CONTENT_IDEAS,
  SAMPLE_MEETING_NOTES,
  SAMPLE_RESEARCH_ITEMS,
  SAMPLE_RESEARCH_TASKS,
} from './data/sampleData';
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

function sortByUpdatedDesc(docs) {
  return [...docs].sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

export default function App() {
  const [activeTab, setActiveTab] = useState('research');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [allowedUsers, setAllowedUsers] = useState([]);
  const [selfRoleDoc, setSelfRoleDoc] = useState(null);

  const [dbResearchItems, setDbResearchItems] = useState([]);
  const [researchLoading, setResearchLoading] = useState(true);

  const [ideas, setIdeas] = useState([]);
  const [ideasLoading, setIdeasLoading] = useState(false);

  const [meetingNotes, setMeetingNotes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [latestReport, setLatestReport] = useState(null);
  const [hubLoading, setHubLoading] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [bannerError, setBannerError] = useState('');

  const roleCandidates = allowedUsers.length > 0 ? allowedUsers : selfRoleDoc ? [selfRoleDoc] : [];
  const userRole = resolveUserRole(user?.email, roleCandidates);
  const isAdmin = userRole === 'admin';
  const canManage = userRole === 'admin' || userRole === 'researcher';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 로그인한 사용자의 본인 권한 문서 확인
  useEffect(() => {
    const normalized = normalizeEmail(user?.email);
    if (!normalized || isAdminEmail(normalized)) {
      setSelfRoleDoc(null);
      return undefined;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'allowedUsers', normalized),
      (docSnap) => {
        if (docSnap.exists()) {
          setSelfRoleDoc({ id: docSnap.id, ...docSnap.data() });
        } else {
          setSelfRoleDoc(null);
        }
      },
      () => {
        setSelfRoleDoc(null);
      }
    );
    return () => unsubscribe();
  }, [user?.email]);

  // 총괄 관리자 또는 연구진은 전체 허가 사용자 목록 조회 (관리자는 전체 목록, 연구원은 본인 문서)
  useEffect(() => {
    if (!isAdmin) {
      setAllowedUsers([]);
      return undefined;
    }

    const unsubscribe = onSnapshot(
      collection(db, 'allowedUsers'),
      (snapshot) => {
        setAllowedUsers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );
    return () => unsubscribe();
  }, [isAdmin]);

  // 연구 자료 구독: 연구진은 전체(공개+미공개), 방문자는 공개 자료만 조회
  useEffect(() => {
    setResearchLoading(true);
    const researchQuery = canManage
      ? collection(db, 'researchItems')
      : query(collection(db, 'researchItems'), where('visibility', '==', 'public'));

    const unsubscribe = onSnapshot(
      researchQuery,
      (snapshot) => {
        const docs = snapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          visibility: 'public',
          ...docSnap.data(),
        }));
        setDbResearchItems(sortByUpdatedDesc(docs));
        setResearchLoading(false);
      },
      (error) => {
        setBannerError(`연구 자료를 불러오지 못했습니다: ${error.message}`);
        setResearchLoading(false);
      }
    );
    return () => unsubscribe();
  }, [canManage]);

  // 연구진 전용 컬렉션 구독 (아이디어, 미팅 기록, 후속 업무, 최근 AI 리포트)
  useEffect(() => {
    if (!canManage) {
      setIdeas([]);
      setMeetingNotes([]);
      setTasks([]);
      setLatestReport(null);
      setIdeasLoading(false);
      setHubLoading(false);
      return undefined;
    }

    setIdeasLoading(true);
    setHubLoading(true);

    const unsubIdeas = onSnapshot(
      collection(db, 'contentIdeas'),
      (snapshot) => {
        setIdeas(sortByUpdatedDesc(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))));
        setIdeasLoading(false);
      },
      (error) => {
        setBannerError(`아이디어 노트를 불러오지 못했습니다: ${error.message}`);
        setIdeasLoading(false);
      }
    );

    const unsubMeetings = onSnapshot(
      collection(db, 'meetingNotes'),
      (snapshot) => {
        const sorted = [...snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))].sort((a, b) =>
          (b.meetingDate || '').localeCompare(a.meetingDate || '')
        );
        setMeetingNotes(sorted);
        setHubLoading(false);
      },
      (error) => {
        setBannerError(`미팅 기록을 불러오지 못했습니다: ${error.message}`);
        setHubLoading(false);
      }
    );

    const unsubTasks = onSnapshot(
      collection(db, 'researchTasks'),
      (snapshot) => {
        setTasks(sortByUpdatedDesc(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))));
      },
      (error) => {
        setBannerError(`후속 업무를 불러오지 못했습니다: ${error.message}`);
      }
    );

    const unsubReports = onSnapshot(
      collection(db, 'aiReports'),
      (snapshot) => {
        const sorted = [...snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))].sort((a, b) =>
          (b.createdAtLabel || '').localeCompare(a.createdAtLabel || '')
        );
        setLatestReport(sorted[0] || null);
      },
      () => {}
    );

    return () => {
      unsubIdeas();
      unsubMeetings();
      unsubTasks();
      unsubReports();
    };
  }, [canManage]);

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

  const saveDocument = (collectionName, data, errorPrefix) =>
    runFirestoreAction(async () => {
      const { id, ...fields } = data;
      if (id) {
        await updateDoc(doc(db, collectionName, id), {
          ...fields,
          updatedTimestamp: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, collectionName), {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      }
    }, errorPrefix);

  const deleteDocument = (collectionName, id, errorPrefix) =>
    runFirestoreAction(async () => {
      await deleteDoc(doc(db, collectionName, id));
    }, errorPrefix);

  const seedCollection = (collectionName, sampleArray, errorPrefix) =>
    runFirestoreAction(async () => {
      const batch = writeBatch(db);
      sampleArray.forEach((item) => {
        const { id: _unusedId, ...fields } = item;
        const ref = doc(collection(db, collectionName));
        batch.set(ref, {
          ...fields,
          createdAt: serverTimestamp(),
          updatedTimestamp: serverTimestamp(),
        });
      });
      await batch.commit();
    }, errorPrefix);

  const handleSaveAllowedUser = (userData) =>
    runFirestoreAction(async () => {
      const emailKey = normalizeEmail(userData.email);
      await setDoc(doc(db, 'allowedUsers', emailKey), {
        email: emailKey,
        name: userData.name,
        role: userData.role,
        updatedAt: userData.updatedAt,
        addedBy: user?.email || '',
        updatedTimestamp: serverTimestamp(),
      });
    }, '사용자 권한 저장에 실패했습니다');

  const handleRunAiAnalysis = async (focusQuestion) => {
    if (!user) return;
    setBannerError('');
    setIsAnalyzing(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          researchItems: displayedResearchItems,
          meetingNotes,
          tasks,
          focusQuestion,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || `AI 분석 요청 실패 (${response.status})`);
      }

      const report = {
        ...payload.analysis,
        createdAtLabel: new Date().toISOString().replace('T', ' ').slice(0, 16),
        createdBy: user.email,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'aiReports'), report);
    } catch (error) {
      setBannerError(error.message || 'AI 연구 분석 실행 중 오류가 발생했습니다.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isSampleFallback = !researchLoading && dbResearchItems.length === 0;
  const visibleSampleResearch = canManage
    ? SAMPLE_RESEARCH_ITEMS
    : SAMPLE_RESEARCH_ITEMS.filter((item) => item.visibility !== 'private');
  const displayedResearchItems = isSampleFallback ? visibleSampleResearch : dbResearchItems;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100 text-slate-900">
      <TopStatusBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        userRole={userRole}
        authLoading={authLoading}
        onLogin={handleLogin}
        onLogout={handleLogout}
        researchCount={displayedResearchItems.length}
        ideaCount={ideas.length}
        taskCount={tasks.filter((t) => t.status !== '완료').length}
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

        {activeTab === 'research' && (
          <ResearchArchive
            items={displayedResearchItems}
            isSampleFallback={isSampleFallback}
            isLoading={researchLoading}
            canManage={canManage}
            isSaving={isSaving}
            onSaveItem={(item) => saveDocument('researchItems', item, '연구 자료 저장에 실패했습니다')}
            onDeleteItem={(id) => deleteDocument('researchItems', id, '연구 자료 삭제에 실패했습니다')}
            onSeedSampleResearch={() =>
              seedCollection('researchItems', SAMPLE_RESEARCH_ITEMS, '샘플 연구 자료 저장에 실패했습니다')
            }
          />
        )}

        {activeTab === 'hub' && (
          <ResearchHub
            user={user}
            canManage={canManage}
            researchItems={displayedResearchItems}
            meetingNotes={meetingNotes}
            tasks={tasks}
            latestReport={latestReport}
            isLoading={hubLoading}
            isSaving={isSaving}
            isAnalyzing={isAnalyzing}
            onLogin={handleLogin}
            onSaveMeeting={(note) => saveDocument('meetingNotes', note, '미팅 기록 저장에 실패했습니다')}
            onDeleteMeeting={(id) => deleteDocument('meetingNotes', id, '미팅 기록 삭제에 실패했습니다')}
            onSeedSampleMeetings={() =>
              seedCollection('meetingNotes', SAMPLE_MEETING_NOTES, '샘플 미팅 기록 저장에 실패했습니다')
            }
            onSaveTask={(task) => saveDocument('researchTasks', task, '후속 업무 저장에 실패했습니다')}
            onDeleteTask={(id) => deleteDocument('researchTasks', id, '후속 업무 삭제에 실패했습니다')}
            onSeedSampleTasks={() =>
              seedCollection('researchTasks', SAMPLE_RESEARCH_TASKS, '샘플 업무 저장에 실패했습니다')
            }
            onRunAiAnalysis={handleRunAiAnalysis}
          />
        )}

        {activeTab === 'ideas' && (
          <IdeaStudio
            ideas={ideas}
            user={user}
            canManage={canManage}
            isLoading={ideasLoading}
            isSaving={isSaving}
            onLogin={handleLogin}
            onSaveIdea={(idea) => saveDocument('contentIdeas', idea, '아이디어 저장에 실패했습니다')}
            onDeleteIdea={(id) => deleteDocument('contentIdeas', id, '아이디어 삭제에 실패했습니다')}
            onSeedSampleIdeas={() =>
              seedCollection('contentIdeas', SAMPLE_CONTENT_IDEAS, '샘플 아이디어 저장에 실패했습니다')
            }
          />
        )}

        {activeTab === 'governance' && (
          <GovernancePanel
            user={user}
            userRole={userRole}
            allowedUsers={allowedUsers}
            isSaving={isSaving}
            onSaveAllowedUser={handleSaveAllowedUser}
            onDeleteAllowedUser={(id) => deleteDocument('allowedUsers', id, '사용자 권한 삭제에 실패했습니다')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Firebase 역할 기반 접근 제어 · 서버 프록시(`/api/analyze`) Gemini AI 연동 · 연구실 운영 가이드 포함
      </footer>
    </div>
  );
}
