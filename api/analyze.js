import { ADMIN_EMAIL, FIREBASE_WEB_API_KEY, FIREBASE_PROJECT_ID } from '../src/config/admin.js';

const GEMINI_MODEL = 'gemini-2.5-flash';

async function verifyFirebaseIdToken(idToken) {
  const response = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(FIREBASE_WEB_API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    }
  );

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const user = data?.users?.[0];
  if (!user?.email) {
    return null;
  }

  return {
    email: user.email.trim().toLowerCase(),
    uid: user.localId,
  };
}

async function checkResearchMemberPermission(email, idToken) {
  if (email === ADMIN_EMAIL.trim().toLowerCase()) {
    return { allowed: true, role: 'admin' };
  }

  const docUrl = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/allowedUsers/${encodeURIComponent(
    email
  )}`;

  const response = await fetch(docUrl, {
    headers: { Authorization: `Bearer ${idToken}` },
  });

  if (!response.ok) {
    return { allowed: false, role: 'viewer' };
  }

  const docData = await response.json();
  const role = docData?.fields?.role?.stringValue || 'viewer';
  const allowed = role === 'admin' || role === 'researcher';
  return { allowed, role };
}

function buildAnalysisPrompt({ researchItems = [], meetingNotes = [], tasks = [], focusQuestion = '' }) {
  const researchText = researchItems
    .slice(0, 20)
    .map(
      (item, idx) =>
        `[연구자료 ${idx + 1}] (${item.category || '기타'} / ${item.visibility === 'private' ? '미공개' : '공개'}) 제목: ${
          item.title
        }\n요약: ${item.summary}\n태그: ${(item.tags || []).join(', ')}`
    )
    .join('\n\n');

  const meetingText = meetingNotes
    .slice(0, 15)
    .map(
      (note, idx) =>
        `[미팅 ${idx + 1}] 일자: ${note.meetingDate || '미상'} | 제목: ${note.title}\n참석자: ${
          note.participants || '-'
        }\n내용: ${note.notes}`
    )
    .join('\n\n');

  const taskText = tasks
    .slice(0, 25)
    .map((task, idx) => `[기존업무 ${idx + 1}] [${task.status}] (${task.priority}) ${task.title}`)
    .join('\n');

  return `당신은 교육학 연구실의 시니어 연구 코디네이터 AI입니다.
아래에 축적된 연구 자료, 미팅 기록, 현재 진행 중인 후속 업무 현황을 종합 분석하여 연구 진행 상황을 체계적으로 파악하고 실행 가능한 후속 연구 업무를 도출해 주세요.

[중점 질문 / 요청사항]
${focusQuestion ? focusQuestion : '전체 연구 흐름과 최근 미팅 기록을 바탕으로 현재 진행 상황을 진단하고 다음 우선순위 업무를 제안해 주세요.'}

[축적된 연구 자료 (${researchItems.length}건)]
${researchText || '등록된 연구 자료 없음'}

[연구 미팅 기록 (${meetingNotes.length}건)]
${meetingText || '등록된 미팅 기록 없음'}

[현재 등록된 후속 업무 (${tasks.length}건)]
${taskText || '등록된 후속 업무 없음'}

반드시 아래 JSON 형식으로만 응답하세요(한국어로 작성):
{
  "overallProgressSummary": "현재 연구 진행 상황과 핵심 흐름에 대한 3~4문장 종합 요약",
  "progressScore": 0에서 100 사이의 정수(현재 자료·미팅·업무 완료도 기반 추정 진척도),
  "progressStage": "예: 문헌 검토 및 설계 단계 / 데이터 수집 단계 / 논문 집필 및 보완 단계",
  "keyInsights": ["핵심 통찰 1", "핵심 통찰 2", "핵심 통찰 3"],
  "bottlenecks": ["보완이 필요한 공백이나 리스크 1", "보완이 필요한 공백이나 리스크 2"],
  "recommendedTasks": [
    {
      "title": "구체적인 후속 연구 업무 제목",
      "description": "무엇을 어떻게 진행하면 좋은지 1~2문장 설명",
      "priority": "높음 또는 보통 또는 낮음",
      "assignee": "추천 담당 (예: 연구책임자, 공동연구자, 전체)"
    }
  ]
}`;
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    return res.status(200).json({ ok: true, geminiConfigured: configured, model: GEMINI_MODEL });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST 요청만 지원합니다.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: '서버에 GEMINI_API_KEY 환경변수가 아직 설정되지 않았습니다. Vercel 프로젝트 설정에서 등록해 주세요.',
      code: 'MISSING_API_KEY',
    });
  }

  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!idToken) {
    return res.status(401).json({ error: '인증 토큰이 필요합니다. 먼저 Google 계정으로 로그인해 주세요.' });
  }

  try {
    const verifiedUser = await verifyFirebaseIdToken(idToken);
    if (!verifiedUser) {
      return res.status(401).json({ error: '유효하지 않거나 만료된 로그인 정보입니다. 다시 로그인해 주세요.' });
    }

    const permission = await checkResearchMemberPermission(verifiedUser.email, idToken);
    if (!permission.allowed) {
      return res.status(403).json({
        error: '연구진(관리자 또는 공동연구자) 권한이 있는 계정만 AI 연구 분석을 실행할 수 있습니다.',
      });
    }

    const { researchItems = [], meetingNotes = [], tasks = [], focusQuestion = '' } = req.body || {};
    const prompt = buildAnalysisPrompt({ researchItems, meetingNotes, tasks, focusQuestion });

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.4,
          },
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      return res.status(502).json({
        error: `Gemini API 호출에 실패했습니다 (${geminiResponse.status}).`,
        detail: errorText.slice(0, 300),
      });
    }

    const geminiData = await geminiResponse.json();
    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    if (!rawText) {
      return res.status(502).json({ error: 'Gemini 응답이 비어 있습니다. 잠시 후 다시 시도해 주세요.' });
    }

    const parsed = JSON.parse(rawText);
    return res.status(200).json({
      analysis: parsed,
      analyzedBy: verifiedUser.email,
      model: GEMINI_MODEL,
    });
  } catch (error) {
    return res.status(500).json({
      error: `분석 처리 중 서버 오류가 발생했습니다: ${error?.message || '알 수 없는 오류'}`,
    });
  }
}
