export const IDEA_STATUS_STYLES = {
  '아이디어 메모': 'bg-sky-50 text-sky-700 border-sky-200',
  '초고 작성중': 'bg-amber-50 text-amber-700 border-amber-200',
  '발행 준비': 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function getIdeaStatusBadgeClass(status) {
  return IDEA_STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}
