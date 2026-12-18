import React, { useMemo, useState } from 'react';
import {
  Bot,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Database,
  Lock,
  LogIn,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../config/admin';
import { TASK_PRIORITIES, TASK_STATUSES } from '../data/sampleData';

const PRIORITY_BADGES = {
  높음: 'bg-rose-100 text-rose-800 border-rose-200',
  보통: 'bg-amber-100 text-amber-800 border-amber-200',
  낮음: 'bg-slate-100 text-slate-700 border-slate-200',
};

const TASK_STATUS_COLORS = {
  '할 일': 'bg-sky-50 text-sky-800 border-sky-200',
  '진행 중': 'bg-amber-50 text-amber-800 border-amber-200',
  완료: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function ResearchHub({
  user,
  canManage,
  researchItems,
  meetingNotes,
  tasks,
  latestReport,
  isLoading,
  isSaving,
  isAnalyzing,
  onLogin,
  onSaveMeeting,
  onDeleteMeeting,
  onSeedSampleMeetings,
  onSaveTask,
  onDeleteTask,
  onSeedSampleTasks,
  onRunAiAnalysis,
}) {
  const [meetingFormOpen, setMeetingFormOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState(null);
  const [meetingTitle, setMeetingTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState(new Date().toISOString().slice(0, 10));
  const [participants, setParticipants] = useState('');
  const [agenda, setAgenda] = useState('');
  const [notes, setNotes] = useState('');

  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('높음');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskFilter, setTaskFilter] = useState('전체');

  const [focusQuestion, setFocusQuestion] = useState('');
  const [addedTaskTitles, setAddedTaskTitles] = useState({});

  const taskStats = useMemo(() => {
    const total = tasks.length;
    const todo = tasks.filter((t) => t.status === '할 일').length;
    const inProgress = tasks.filter((t) => t.status === '진행 중').length;
    const done = tasks.filter((t) => t.status === '완료').length;
    const rate = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, todo, inProgress, done, rate };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (taskFilter === '전체') return tasks;
    return tasks.filter((t) => t.status === taskFilter);
  }, [tasks, taskFilter]);

  if (!canManage) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
          <Lock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-slate-900">연구 미팅 · AI 분석 공간은 연구진 전용입니다</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
          {user
            ? `현재 로그인된 계정(${user.email})은 일반 방문자 권한입니다. 관리자(${ADMIN_EMAIL})에게 공동연구자 권한 부여를 요청해 주세요.`
            : '미공개 연구 자료, 미팅 기록, AI 연구 분석 및 후속 업무 기능은 허가된 연구진만 사용할 수 있습니다.'}
        </p>
        {!user && (
          <button
            type="button"
            onClick={onLogin}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800"
          >
            <LogIn className="h-4 w-4" />
            연구진 Google 로그인
          </button>
        )}
      </section>
    );
  }

  const openMeetingEditor = (meeting = null) => {
    setEditingMeeting(meeting);
    setMeetingTitle(meeting?.title || '');
    setMeetingDate(meeting?.meetingDate || new Date().toISOString().slice(0, 10));
    setParticipants(meeting?.participants || '');
    setAgenda(meeting?.agenda || '');
    setNotes(meeting?.notes || '');
    setMeetingFormOpen(true);
  };

  const handleMeetingSubmit = async (event) => {
    event.preventDefault();
    if (!meetingTitle.trim() || !notes.trim()) return;
    await onSaveMeeting({
      id: editingMeeting?.id,
      title: meetingTitle.trim(),
      meetingDate,
      participants: participants.trim() || '연구진',
      agenda: agenda.trim(),
      notes: notes.trim(),
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setMeetingFormOpen(false);
    setEditingMeeting(null);
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    if (!taskTitle.trim()) return;
    await onSaveTask({
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      priority: taskPriority,
      status: '할 일',
      sourceType: '직접 등록',
      assignee: taskAssignee.trim() || '연구실',
      dueDate: taskDueDate || '',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setTaskTitle('');
    setTaskDesc('');
    setTaskAssignee('');
    setTaskDueDate('');
    setTaskFormOpen(false);
  };

  const handleAdoptSuggestedTask = async (suggested) => {
    await onSaveTask({
      title: suggested.title,
      description: suggested.description || '',
      priority: ['높음', '보통', '낮음'].includes(suggested.priority) ? suggested.priority : '보통',
      status: '할 일',
      sourceType: 'AI 도출',
      assignee: suggested.assignee || '연구진',
      dueDate: '',
      updatedAt: new Date().toISOString().slice(0, 10),
    });
    setAddedTaskTitles((prev) => ({ ...prev, [suggested.title]: true }));
  };

  const privateCount = researchItems.filter((item) => item.visibility === 'private').length;

  return (
    <div className="space-y-8">
      {/* 1. 연구 진행 상황 요약 대시보드 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 to-white p-5 shadow-xs">
          <p className="text-xs font-bold text-indigo-700">축적된 연구 자료</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{researchItems.length}건</p>
          <p className="mt-1 text-xs text-slate-500">공개 {researchItems.length - privateCount} · 미공개 {privateCount}</p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-violet-50/70 to-white p-5 shadow-xs">
          <p className="text-xs font-bold text-violet-700">누적 미팅 기록</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{meetingNotes.length}건</p>
          <p className="mt-1 text-xs text-slate-500">AI 분석의 핵심 맥락 데이터</p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 to-white p-5 shadow-xs">
          <p className="text-xs font-bold text-amber-700">진행 중인 후속 업무</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">{taskStats.todo + taskStats.inProgress}건</p>
          <p className="mt-1 text-xs text-slate-500">
            할 일 {taskStats.todo} · 진행 중 {taskStats.inProgress}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-emerald-700">후속 업무 완료율</p>
            <span className="text-sm font-extrabold text-emerald-700">{taskStats.rate}%</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${taskStats.rate}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            전체 {taskStats.total}건 중 {taskStats.done}건 완료
          </p>
        </div>
      </section>

      {/* 2. Gemini AI 연구 종합 분석 & 후속 업무 도출 */}
      <section className="overflow-hidden rounded-2xl border border-violet-200 bg-white shadow-sm">
        <div className="h-2 w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-500" />
        <div className="p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">AI 연구 현황 진단 및 후속 업무 도출</h2>
                <p className="text-xs text-slate-500">
                  DB에 축적된 연구 자료({researchItems.length}건)·미팅 기록({meetingNotes.length}건)·기존 업무(
                  {tasks.length}건)를 서버 보안 프록시(`/api/analyze`)로 안전하게 분석합니다.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isAnalyzing}
              onClick={() => onRunAiAnalysis(focusQuestion)}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              {isAnalyzing ? 'Gemini AI가 분석 중...' : 'AI 종합 분석 실행하기'}
            </button>
          </div>

          <div className="mt-4">
            <input
              type="text"
              value={focusQuestion}
              onChange={(event) => setFocusQuestion(event.target.value)}
              placeholder="선택 입력: AI에게 특별히 묻고 싶은 질문 (예: 12월 미팅을 기준으로 IRB 전까지 우선 처리할 업무를 뽑아줘)"
              aria-label="AI 분석 중점 질문"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none"
            />
          </div>

          {latestReport && (
            <div className="mt-6 space-y-5 rounded-2xl border border-violet-100 bg-violet-50/40 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-violet-600 px-3 py-1 text-xs font-bold text-white">
                    {latestReport.progressStage || '진행 분석 완료'}
                  </span>
                  <span className="text-sm font-bold text-violet-900">
                    추정 진척도: {latestReport.progressScore ?? '-'}%
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  최근 분석: {latestReport.createdAtLabel} ({latestReport.createdBy})
                </span>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-violet-800">연구 진행 상황 종합</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-800">{latestReport.overallProgressSummary}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-emerald-100 bg-white p-4">
                  <h4 className="text-xs font-bold text-emerald-700">핵심 발견 및 진전 사항</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                    {(latestReport.keyInsights || []).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-amber-100 bg-white p-4">
                  <h4 className="text-xs font-bold text-amber-700">보완이 필요한 공백 · 리스크</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                    {(latestReport.bottlenecks || []).map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {(latestReport.recommendedTasks || []).length > 0 && (
                <div>
                  <h4 className="mb-2 text-xs font-bold text-violet-900">AI가 제안한 후속 연구 업무</h4>
                  <div className="grid gap-3 md:grid-cols-2">
                    {latestReport.recommendedTasks.map((task, idx) => {
                      const alreadyAdded = Boolean(addedTaskTitles[task.title]);
                      return (
                        <div
                          key={idx}
                          className="flex flex-col justify-between rounded-xl border border-violet-200 bg-white p-4 shadow-xs"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                                  PRIORITY_BADGES[task.priority] || PRIORITY_BADGES['보통']
                                }`}
                              >
                                중요도: {task.priority || '보통'}
                              </span>
                              <span className="text-[11px] text-slate-500">{task.assignee || '연구진'}</span>
                            </div>
                            <h5 className="mt-2 text-sm font-bold text-slate-900">{task.title}</h5>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600">{task.description}</p>
                          </div>

                          <button
                            type="button"
                            disabled={alreadyAdded || isSaving}
                            onClick={() => handleAdoptSuggestedTask(task)}
                            className={`mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                              alreadyAdded
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-violet-600 text-white hover:bg-violet-700'
                            }`}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {alreadyAdded ? '후속 업무에 등록됨' : '후속 업무 보드에 추가'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 3. 미팅 기록 + 후속 업무 보드 */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* 미팅 기록 패널 */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">연구 미팅 기록</h2>
            </div>

            <div className="flex items-center gap-2">
              {meetingNotes.length === 0 && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onSeedSampleMeetings}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <Database className="h-3.5 w-3.5" />
                  샘플 넣기
                </button>
              )}
              <button
                type="button"
                onClick={() => openMeetingEditor(null)}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                미팅 기록 추가
              </button>
            </div>
          </div>

          {meetingFormOpen && (
            <form onSubmit={handleMeetingSubmit} className="space-y-3 rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-indigo-900">
                  {editingMeeting ? '미팅 기록 수정' : '새 미팅 기록 작성'}
                </h3>
                <button
                  type="button"
                  onClick={() => setMeetingFormOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                required
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="미팅 제목 (예: 12월 연구진 정기 세미나)"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="date"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  value={participants}
                  onChange={(e) => setParticipants(e.target.value)}
                  placeholder="참석자 (예: 교수, 대학원생 2명)"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                value={agenda}
                onChange={(e) => setAgenda(e.target.value)}
                placeholder="주요 안건"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <textarea
                rows={4}
                required
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="논의 내용, 결정 사항, 남은 질문 등을 자유롭게 적어 주세요."
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMeetingFormOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  {isSaving ? '저장 중...' : '저장하기'}
                </button>
              </div>
            </form>
          )}

          {isLoading ? (
            <p className="text-sm text-slate-500">미팅 기록을 불러오는 중...</p>
          ) : meetingNotes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              아직 미팅 기록이 없습니다. 미팅 내용을 기록하면 AI가 맥락을 함께 분석해 줍니다.
            </p>
          ) : (
            <div className="space-y-3">
              {meetingNotes.map((note) => (
                <article key={note.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700">
                        <Calendar className="h-3.5 w-3.5" />
                        {note.meetingDate}
                      </span>
                      <h3 className="mt-1 text-sm font-bold text-slate-900">{note.title}</h3>
                      <p className="text-xs text-slate-500">참석: {note.participants}</p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openMeetingEditor(note)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-slate-800"
                        aria-label="미팅 수정"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMeeting(note.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        aria-label="미팅 삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {note.agenda && <p className="mt-2 text-xs font-medium text-slate-700">안건: {note.agenda}</p>}
                  <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-600">{note.notes}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 후속 연구 업무 보드 */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">후속 연구 업무 관리</h2>
            </div>

            <div className="flex items-center gap-2">
              {tasks.length === 0 && (
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onSeedSampleTasks}
                  className="inline-flex items-center gap-1 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <Database className="h-3.5 w-3.5" />
                  샘플 넣기
                </button>
              )}
              <button
                type="button"
                onClick={() => setTaskFormOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                업무 직접 추가
              </button>
            </div>
          </div>

          {taskFormOpen && (
            <form onSubmit={handleTaskSubmit} className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
              <input
                type="text"
                required
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="후속 연구 업무 제목"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={taskDesc}
                onChange={(e) => setTaskDesc(e.target.value)}
                placeholder="상세 실행 내용"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  {TASK_PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      중요도: {p}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={taskAssignee}
                  onChange={(e) => setTaskAssignee(e.target.value)}
                  placeholder="담당자"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(e) => setTaskDueDate(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTaskFormOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  등록하기
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap gap-1.5">
            {TASK_STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setTaskFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  taskFilter === status ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          {filteredTasks.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
              표시할 후속 업무가 없습니다. AI 분석으로 도출하거나 직접 업무를 추가해 보세요.
            </p>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map((task) => (
                <article key={task.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                          PRIORITY_BADGES[task.priority] || PRIORITY_BADGES['보통']
                        }`}
                      >
                        {task.priority}
                      </span>
                      <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                        {task.sourceType || '직접 등록'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={task.status}
                        onChange={(e) =>
                          onSaveTask({
                            ...task,
                            status: e.target.value,
                            updatedAt: new Date().toISOString().slice(0, 10),
                          })
                        }
                        aria-label="업무 진행 상태 변경"
                        className={`rounded-lg border px-2 py-1 text-xs font-semibold ${
                          TASK_STATUS_COLORS[task.status] || 'bg-white'
                        }`}
                      >
                        <option value="할 일">할 일</option>
                        <option value="진행 중">진행 중</option>
                        <option value="완료">완료</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                        aria-label="업무 삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3
                    className={`mt-2 text-sm font-bold ${
                      task.status === '완료' ? 'text-slate-400 line-through' : 'text-slate-900'
                    }`}
                  >
                    {task.title}
                  </h3>
                  {task.description && <p className="mt-1 text-xs leading-relaxed text-slate-600">{task.description}</p>}
                  <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-500">
                    <span>담당: {task.assignee || '연구실'}</span>
                    {task.dueDate && <span>목표일: {task.dueDate}</span>}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
