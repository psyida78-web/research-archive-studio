import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Wrench,
} from 'lucide-react';
import { ADMIN_EMAIL, USER_ROLES } from '../config/admin';

const FIRESTORE_RULES_TEXT = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function userEmail() {
      return request.auth != null && request.auth.token.email != null
        ? request.auth.token.email.lower()
        : "";
    }

    function isSuperAdmin() {
      return userEmail() == "${ADMIN_EMAIL.toLowerCase()}";
    }

    function hasRoleDoc() {
      return request.auth != null
        && exists(/databases/$(database)/documents/allowedUsers/$(userEmail()));
    }

    function userRole() {
      return hasRoleDoc()
        ? get(/databases/$(database)/documents/allowedUsers/$(userEmail())).data.role
        : "viewer";
    }

    function isResearchMember() {
      return isSuperAdmin() || userRole() in ["admin", "researcher"];
    }

    function isAdmin() {
      return isSuperAdmin() || userRole() == "admin";
    }

    // 연구 자료: 공개 문서는 누구나 읽기 가능, 미공개(private)는 연구진만 열람 가능
    match /researchItems/{docId} {
      allow read: if resource.data.visibility != "private" || isResearchMember();
      allow write: if isResearchMember();
    }

    // 미팅 기록, 후속 업무, AI 리포트, 아이디어: 연구진 전용
    match /meetingNotes/{docId} {
      allow read, write: if isResearchMember();
    }
    match /researchTasks/{docId} {
      allow read, write: if isResearchMember();
    }
    match /aiReports/{docId} {
      allow read, write: if isResearchMember();
    }
    match /contentIdeas/{docId} {
      allow read, write: if isResearchMember();
    }

    // 사용자별 접근 권한 테이블: 본인 권한 확인 또는 관리자 관리
    match /allowedUsers/{emailDoc} {
      allow read: if isAdmin() || (request.auth != null && userEmail() == emailDoc);
      allow write: if isAdmin();
    }
  }
}`;

export function GovernancePanel({
  user,
  userRole,
  allowedUsers,
  isSaving,
  onSaveAllowedUser,
  onDeleteAllowedUser,
}) {
  const [newEmail, setNewEmail] = useState('');
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('researcher');
  const [copiedRules, setCopiedRules] = useState(false);

  const [apiStatus, setApiStatus] = useState({ checked: false, configured: false, model: '', loading: false });

  const isAdmin = userRole === 'admin';
  const canManage = userRole === 'admin' || userRole === 'researcher';

  const checkApiStatus = async () => {
    setApiStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch('/api/analyze');
      if (res.ok) {
        const data = await res.json();
        setApiStatus({
          checked: true,
          configured: Boolean(data.geminiConfigured),
          model: data.model || 'gemini-2.5-flash',
          loading: false,
        });
        return;
      }
    } catch {
      // 로컬 vite dev 환경 등에서는 /api/analyze가 없을 수 있습니다.
    }
    setApiStatus({ checked: true, configured: false, model: '', loading: false });
  };

  useEffect(() => {
    if (canManage) {
      checkApiStatus();
    }
  }, [canManage]);

  if (!canManage) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <Lock className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">권한 · 보안 · 운영 관리는 연구진 전용 메뉴입니다</h2>
        <p className="mt-1 text-sm text-slate-600">허가된 관리자 또는 공동연구자 계정으로 로그인해 주세요.</p>
      </section>
    );
  }

  const handleAddUser = async (event) => {
    event.preventDefault();
    if (!newEmail.trim()) return;
    await onSaveAllowedUser({
      email: newEmail.trim().toLowerCase(),
      name: newName.trim() || '공동연구자',
      role: newRole,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setNewEmail('');
    setNewName('');
  };

  const handleCopyRules = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULES_TEXT);
      setCopiedRules(true);
      setTimeout(() => setCopiedRules(false), 2000);
    } catch {
      // 클립보드 권한이 막힌 경우 무시
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. 사용자별 접근 권한 관리 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="text-lg font-bold text-slate-900">사용자별 접근 권한 관리 (미공개 자료 보호)</h2>
              <p className="text-xs text-slate-500">
                미공개 연구 자료, 미팅 기록, AI 분석 기능을 사용할 수 있는 Google 이메일과 역할을 관리합니다.
              </p>
            </div>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-bold ${USER_ROLES[userRole]?.badgeClass}`}>
            내 권한: {USER_ROLES[userRole]?.label}
          </span>
        </div>

        {/* 역할 안내 카드 3종 */}
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {Object.entries(USER_ROLES).map(([key, info]) => (
            <div key={key} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold ${info.badgeClass}`}>
                {info.label}
              </span>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{info.description}</p>
            </div>
          ))}
        </div>

        {/* 총괄 관리자만 공동연구자 추가/삭제 가능 */}
        {isAdmin ? (
          <form onSubmit={handleAddUser} className="mt-5 grid gap-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 sm:grid-cols-4">
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="공동연구자 Google 이메일"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm sm:col-span-2"
            />
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="이름 / 소속 (예: 김연구 박사과정)"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            />
            <div className="flex gap-2">
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="researcher">공동연구자</option>
                <option value="admin">관리자</option>
              </select>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <UserPlus className="h-3.5 w-3.5" />
                추가
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
            새 연구원 추가·권한 변경은 총괄 관리자({ADMIN_EMAIL})만 실행할 수 있습니다.
          </p>
        )}

        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-slate-900">{ADMIN_EMAIL}</p>
              <p className="text-xs text-slate-600">기본 총괄 관리자 (고정)</p>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
              총괄 관리자
            </span>
          </div>

          {allowedUsers.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{member.email || member.id}</p>
                <p className="text-xs text-slate-500">
                  {member.name || '공동연구자'} · 등록일 {member.updatedAt || '-'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                    USER_ROLES[member.role]?.badgeClass || USER_ROLES.researcher.badgeClass
                  }`}
                >
                  {USER_ROLES[member.role]?.label || '공동연구자'}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteAllowedUser(member.id)}
                    className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                    aria-label="권한 삭제"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. API 키 보안 관리 & Firestore 규칙 */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">API 키 보안 관리 현황</h2>
            </div>
            <button
              type="button"
              onClick={checkApiStatus}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${apiStatus.loading ? 'animate-spin' : ''}`} />
              상태 점검
            </button>
          </div>

          <div
            className={`mt-4 rounded-xl border p-4 text-xs leading-relaxed ${
              apiStatus.configured
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {apiStatus.configured ? (
              <p>
                <strong>연결됨:</strong> Vercel 서버 환경변수 <code>GEMINI_API_KEY</code>가 안전하게 설정되어 있습니다
                (모델: {apiStatus.model}). 브라우저는 키를 직접 알지 못하며 `/api/analyze` 서버가 로그인 토큰을 검증한
                뒤 대신 호출합니다.
              </p>
            ) : (
              <p>
                <strong>설정 필요:</strong> 아직 서버 환경변수 <code>GEMINI_API_KEY</code>가 감지되지 않았습니다.
                Vercel 대시보드 → Project Settings → Environment Variables에 <code>GEMINI_API_KEY</code>를 등록하고
                재배포하면 AI 분석이 활성화됩니다.
              </p>
            )}
          </div>

          <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600">
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Gemini API 키는 절대 `src/` 코드나 GitHub에 올리지 않습니다.</strong> 반드시 Vercel 서버
                환경변수에만 저장하세요.
              </span>
            </li>
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>Firebase `firebaseConfig`는 공개 식별자입니다.</strong> 실제 데이터 보호는 아래{' '}
                <strong>Firestore 보안 규칙</strong>이 담당합니다.
              </span>
            </li>
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <strong>이중 보안 검사:</strong> `/api/analyze`는 로그인한 사용자의 Firebase 토큰과 연구진 권한을 먼저
                확인한 뒤에만 AI를 호출합니다.
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">미공개 자료 보호용 Firestore 보안 규칙</h2>
            <button
              type="button"
              onClick={handleCopyRules}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              {copiedRules ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedRules ? '복사됨' : '규칙 복사'}
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Firebase 콘솔 → Firestore Database → 규칙(Rules) 탭에 붙여넣고 <strong>게시</strong>하세요.
          </p>
          <pre className="mt-3 max-h-64 overflow-auto rounded-xl bg-slate-900 p-3.5 text-[11px] leading-relaxed text-slate-100">
            {FIRESTORE_RULES_TEXT}
          </pre>
        </div>
      </section>

      {/* 3. 교육 후 지속 확장 및 시스템 유지관리 가이드 */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Wrench className="h-5 w-5 text-violet-600" />
          <div>
            <h2 className="text-lg font-bold text-slate-900">교육 후 기능 확장 및 시스템 유지관리 방법</h2>
            <p className="text-xs text-slate-500">
              수업이 끝난 뒤에도 안전하게 기능을 추가하고 비용·보안을 관리하는 표준 절차입니다(전체 내용은 저장소{' '}
              <code>MAINTENANCE_GUIDE.md</code>에도 저장됨).
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
            <h3 className="text-sm font-bold text-indigo-900">1. 새 기능 추가 사이클</h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>로컬 폴더에서 AI 코딩 도우미에게 원하는 화면·기능 수정 요청</li>
              <li>`npm run build`로 빌드 오류 0건 확인</li>
              <li>`git add .` → `git commit` → `git push` 실행</li>
              <li>약 1분 뒤 Vercel 자동 재배포 완료 확인</li>
            </ol>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <h3 className="text-sm font-bold text-emerald-900">2. 월간 보안 · 키 점검</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>졸업/이동한 연구원 이메일은 위 권한 목록에서 즉시 삭제</li>
              <li>Google AI Studio에서 Gemini API 사용량 및 예산 알림 확인</li>
              <li>이상 징후 시 Google AI Studio에서 새 키 발급 후 Vercel `GEMINI_API_KEY` 교체 및 Redeploy</li>
            </ul>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-4">
            <h3 className="text-sm font-bold text-amber-900">3. 무료 한도 · 데이터 백업</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700">
              <li>Firebase Spark 무료 요금제: 일일 읽기 5만 건 / 쓰기 2만 건 내 무료</li>
              <li>원문 PDF는 Google Drive 링크로만 연결해 DB 용량 절약</li>
              <li>중요 논문·회의록 원본은 Google Drive에도 이중 보관 권장</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
