export const ADMIN_EMAIL = 'psyida78@gmail.com';
export const FIREBASE_PROJECT_ID = 'psyida';
export const FIREBASE_WEB_API_KEY = 'AIzaSyD5TKNnh8SlO_oR-rUwPmV_J1PYqtGyIg0';

export const USER_ROLES = {
  admin: {
    label: '총괄 관리자',
    description: '공개·미공개 연구 자료, 미팅 기록, AI 분석, 아이디어 및 사용자 권한 관리 가능',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  researcher: {
    label: '공동연구자',
    description: '공개·미공개 연구 자료, 미팅 기록, AI 분석, 후속 업무 및 아이디어 작성·수정 가능',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  viewer: {
    label: '일반 방문자',
    description: '공개(Public)로 설정된 연구 자료 열람만 가능',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
};

export function normalizeEmail(email) {
  return (email || '').trim().toLowerCase();
}

export function isAdminEmail(email) {
  if (!email) return false;
  return normalizeEmail(email) === normalizeEmail(ADMIN_EMAIL);
}

export function resolveUserRole(email, allowedUsers = []) {
  const normalized = normalizeEmail(email);
  if (!normalized) return 'viewer';
  if (isAdminEmail(normalized)) return 'admin';

  const matched = allowedUsers.find((entry) => normalizeEmail(entry.email || entry.id) === normalized);
  if (matched && (matched.role === 'admin' || matched.role === 'researcher')) {
    return matched.role;
  }
  return 'viewer';
}
