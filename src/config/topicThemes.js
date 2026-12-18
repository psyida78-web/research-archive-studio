export const RESEARCH_TOPIC_THEMES = {
  '학술 논문': {
    label: '학술 논문',
    dot: 'bg-indigo-500',
    topBar: 'bg-gradient-to-r from-indigo-600 to-blue-500',
    cardShell: 'border-indigo-200/80 bg-gradient-to-b from-indigo-50/60 via-white to-white hover:border-indigo-400',
    badge: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    tagPill: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
    linkText: 'text-indigo-700 hover:text-indigo-900',
    detailBtn: 'border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100',
    activeFilter: 'bg-indigo-600 text-white shadow-sm',
    modalHeader: 'bg-gradient-to-r from-indigo-50 to-blue-50/60 border-indigo-100',
    modalCta: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    summaryBox: 'bg-indigo-50/60 border border-indigo-100',
  },
  '강의안·자료': {
    label: '강의안·자료',
    dot: 'bg-emerald-500',
    topBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    cardShell: 'border-emerald-200/80 bg-gradient-to-b from-emerald-50/60 via-white to-white hover:border-emerald-400',
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    tagPill: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    linkText: 'text-emerald-700 hover:text-emerald-900',
    detailBtn: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-100',
    activeFilter: 'bg-emerald-600 text-white shadow-sm',
    modalHeader: 'bg-gradient-to-r from-emerald-50 to-teal-50/60 border-emerald-100',
    modalCta: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    summaryBox: 'bg-emerald-50/60 border border-emerald-100',
  },
  '연구 보고서': {
    label: '연구 보고서',
    dot: 'bg-violet-500',
    topBar: 'bg-gradient-to-r from-violet-600 to-fuchsia-500',
    cardShell: 'border-violet-200/80 bg-gradient-to-b from-violet-50/60 via-white to-white hover:border-violet-400',
    badge: 'bg-violet-100 text-violet-800 border-violet-200',
    tagPill: 'bg-violet-50 text-violet-700 hover:bg-violet-100',
    linkText: 'text-violet-700 hover:text-violet-900',
    detailBtn: 'border-violet-200 bg-violet-50/70 text-violet-700 hover:bg-violet-100',
    activeFilter: 'bg-violet-600 text-white shadow-sm',
    modalHeader: 'bg-gradient-to-r from-violet-50 to-fuchsia-50/60 border-violet-100',
    modalCta: 'bg-violet-600 hover:bg-violet-700 text-white',
    summaryBox: 'bg-violet-50/60 border border-violet-100',
  },
  '정책·트렌드': {
    label: '정책·트렌드',
    dot: 'bg-orange-500',
    topBar: 'bg-gradient-to-r from-orange-500 to-amber-500',
    cardShell: 'border-orange-200/80 bg-gradient-to-b from-orange-50/60 via-white to-white hover:border-orange-400',
    badge: 'bg-orange-100 text-orange-800 border-orange-200',
    tagPill: 'bg-orange-50 text-orange-700 hover:bg-orange-100',
    linkText: 'text-orange-700 hover:text-orange-900',
    detailBtn: 'border-orange-200 bg-orange-50/70 text-orange-700 hover:bg-orange-100',
    activeFilter: 'bg-orange-500 text-white shadow-sm',
    modalHeader: 'bg-gradient-to-r from-orange-50 to-amber-50/60 border-orange-100',
    modalCta: 'bg-orange-500 hover:bg-orange-600 text-white',
    summaryBox: 'bg-orange-50/60 border border-orange-100',
  },
};

const DEFAULT_RESEARCH_THEME = RESEARCH_TOPIC_THEMES['학술 논문'];

export function getResearchTopicTheme(category) {
  return RESEARCH_TOPIC_THEMES[category] || DEFAULT_RESEARCH_THEME;
}

export const IDEA_FORMAT_THEMES = {
  '블로그 칼럼': {
    dot: 'bg-rose-500',
    topBar: 'bg-gradient-to-r from-rose-500 to-pink-500',
    cardShell: 'border-rose-200/80 bg-gradient-to-b from-rose-50/60 via-white to-white hover:border-rose-400',
    formatBadge: 'bg-rose-100 text-rose-800 border-rose-200',
    previewBox: 'bg-rose-50/50 border border-rose-100',
    tagPill: 'bg-rose-50 text-rose-700',
    modalHeader: 'bg-gradient-to-r from-rose-50 to-pink-50/60 border-rose-100',
  },
  '뉴스레터': {
    dot: 'bg-sky-500',
    topBar: 'bg-gradient-to-r from-sky-500 to-cyan-500',
    cardShell: 'border-sky-200/80 bg-gradient-to-b from-sky-50/60 via-white to-white hover:border-sky-400',
    formatBadge: 'bg-sky-100 text-sky-800 border-sky-200',
    previewBox: 'bg-sky-50/50 border border-sky-100',
    tagPill: 'bg-sky-50 text-sky-700',
    modalHeader: 'bg-gradient-to-r from-sky-50 to-cyan-50/60 border-sky-100',
  },
  '강의 슬라이드 개요': {
    dot: 'bg-emerald-500',
    topBar: 'bg-gradient-to-r from-emerald-500 to-teal-500',
    cardShell: 'border-emerald-200/80 bg-gradient-to-b from-emerald-50/60 via-white to-white hover:border-emerald-400',
    formatBadge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    previewBox: 'bg-emerald-50/50 border border-emerald-100',
    tagPill: 'bg-emerald-50 text-emerald-700',
    modalHeader: 'bg-gradient-to-r from-emerald-50 to-teal-50/60 border-emerald-100',
  },
  '학회 발표 초안': {
    dot: 'bg-violet-500',
    topBar: 'bg-gradient-to-r from-violet-600 to-indigo-500',
    cardShell: 'border-violet-200/80 bg-gradient-to-b from-violet-50/60 via-white to-white hover:border-violet-400',
    formatBadge: 'bg-violet-100 text-violet-800 border-violet-200',
    previewBox: 'bg-violet-50/50 border border-violet-100',
    tagPill: 'bg-violet-50 text-violet-700',
    modalHeader: 'bg-gradient-to-r from-violet-50 to-indigo-50/60 border-violet-100',
  },
};

const DEFAULT_IDEA_FORMAT_THEME = IDEA_FORMAT_THEMES['블로그 칼럼'];

export function getIdeaFormatTheme(targetFormat) {
  return IDEA_FORMAT_THEMES[targetFormat] || DEFAULT_IDEA_FORMAT_THEME;
}
